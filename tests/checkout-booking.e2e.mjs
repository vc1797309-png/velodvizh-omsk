import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const productActions = {
  tube: 'kenda-26-inner-tube',
  cassette: 'sram-pg950',
};
const districts = new Map([
  ['Центр', 200],
  ['Левый берег', 250],
  ['Заречье', 250],
  ['Советский округ', 300],
  ['Ленинский округ', 300],
]);
let server;
let serverPort;
let serverOutput = '';

async function freePort() {
  const listener = net.createServer();
  await new Promise((resolvePromise, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolvePromise);
  });
  const { port } = listener.address();
  await new Promise((resolvePromise, reject) => listener.close((error) => error ? reject(error) : resolvePromise()));
  return port;
}

function killProcessGroup(process) {
  if (!process?.pid || process.exitCode !== null) return;
  try { globalThis.process.kill(-process.pid, 'SIGTERM'); } catch { process.kill('SIGTERM'); }
}

async function findChromium() {
  const candidates = [
    process.env.CHROMIUM_BIN,
    '/repl/tools/bin/chromium',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { await access(candidate); return candidate; } catch { /* try next installed browser */ }
  }
  throw new Error('Chromium не найден. Укажите путь через CHROMIUM_BIN.');
}

async function waitForServer() {
  const url = `http://127.0.0.1:${serverPort}/`;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Vite завершился:\n${serverOutput}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* server is still starting */ }
    await delay(150);
  }
  throw new Error(`Vite не запустился на ${url}:\n${serverOutput}`);
}

before(async () => {
  serverPort = await freePort();
  server = spawn('pnpm', ['exec', 'vite', '--config', 'vite.config.ts', '--host', '127.0.0.1'], {
    cwd: projectDir,
    env: { ...process.env, PORT: String(serverPort), BASE_PATH: '/' },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.setEncoding('utf8').on('data', (chunk) => { serverOutput = (serverOutput + chunk).slice(-5000); });
  server.stderr.setEncoding('utf8').on('data', (chunk) => { serverOutput = (serverOutput + chunk).slice(-5000); });
  await waitForServer();
});

after(async () => {
  killProcessGroup(server);
  if (server?.pid && server.exitCode === null) {
    await Promise.race([once(server, 'exit'), delay(1500)]);
  }
});

async function freeBrowserPort() {
  return freePort();
}

async function openBrowser(path) {
  if (typeof WebSocket === 'undefined') throw new Error('Для браузерных тестов нужен Node.js с поддержкой WebSocket.');
  const chromium = await findChromium();
  const remotePort = await freeBrowserPort();
  const profile = await mkdtemp(resolve(tmpdir(), 'velodvizh-e2e-'));
  const browserProcess = spawn(chromium, [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--disable-background-networking',
    '--no-first-run',
    `--remote-debugging-port=${remotePort}`,
    '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${profile}`,
    `http://127.0.0.1:${serverPort}${path}`,
  ], { detached: true, stdio: 'ignore' });

  let target;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const targets = await fetch(`http://127.0.0.1:${remotePort}/json/list`).then((response) => response.json());
      target = targets.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
      if (target) break;
    } catch { /* Chromium is still starting */ }
    if (browserProcess.exitCode !== null) throw new Error(`Chromium завершился с кодом ${browserProcess.exitCode}.`);
    await delay(100);
  }
  if (!target) throw new Error('Не удалось открыть вкладку Chromium для теста.');

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let nextId = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const handlers = pending.get(message.id);
    if (!handlers) return;
    pending.delete(message.id);
    if (message.error) handlers.reject(new Error(message.error.message));
    else handlers.resolve(message.result);
  });
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  const call = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await call('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    }
    return result.result?.value;
  };
  const waitFor = async (expression, description, timeoutMs = 10000) => {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (await evaluate(expression)) return;
      await delay(100);
    }
    throw new Error(`Ожидание не выполнено: ${description}`);
  };
  const navigate = async (route, readySelector) => {
    await call('Page.navigate', { url: `http://127.0.0.1:${serverPort}${route}` });
    await waitFor('document.readyState === "complete"', `загрузка ${route}`);
    if (readySelector) await waitFor(`Boolean(document.querySelector(${JSON.stringify(readySelector)}))`, readySelector);
  };
  const click = async (selector) => {
    await waitFor(`Boolean(document.querySelector(${JSON.stringify(selector)}))`, selector);
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  };
  const fill = async (selector, value) => {
    const ok = await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) return false;
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
      if (!setter) return false;
      setter.call(element, ${JSON.stringify(value)});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    assert.equal(ok, true, `Поле не найдено или не поддерживает ввод: ${selector}`);
  };
  const text = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ''`);
  const close = async () => {
    try { socket.close(); } catch { /* already closed */ }
    killProcessGroup(browserProcess);
    if (browserProcess.pid && browserProcess.exitCode === null) {
      await Promise.race([once(browserProcess, 'exit'), delay(2000)]);
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };

  await call('Runtime.enable');
  await call('Page.enable');
  return { call, evaluate, waitFor, navigate, click, fill, text, close };
}

const asDigits = (value) => String(value).replace(/\D/g, '');
const getSummaryLines = (page) => page.evaluate(`Array.from(document.querySelectorAll('dl > div')).map((row) => [
  row.querySelector('dt')?.innerText?.trim() ?? '',
  row.querySelector('dd')?.innerText?.trim() ?? ''
])`);

async function addProduct(page, id, count = 1) {
  await page.navigate(`/product/${id}`, `[data-testid="button-add-cart-${id}"]`);
  for (let index = 0; index < count; index += 1) {
    await page.click(`[data-testid="button-add-cart-${id}"]`);
  }
  await page.waitFor(
    `JSON.parse(localStorage.getItem('velodvizh:cart:v1') || '[]').some((line) => line.productId === ${JSON.stringify(id)})`,
    `${id} в локальной корзине`,
  );
}

test('checkout totals, delivery rates, validation, and saved order survive reload', { timeout: 120000 }, async () => {
  const page = await openBrowser('/catalog');
  try {
    await page.waitFor('Boolean(document.querySelector("[data-testid^=\\"card-product-\\"]"))', 'каталог');
    await page.evaluate('localStorage.clear()');
    await addProduct(page, productActions.tube);
    await page.navigate('/cart', `[data-testid="cart-item-${productActions.tube}"]`);

    for (const [district, price] of districts) {
      await page.fill('[data-testid="select-delivery-district"]', district);
      const lines = await getSummaryLines(page);
      const delivery = lines.find(([label]) => label === 'Доставка')?.[1] ?? '';
      assert.equal(asDigits(delivery), String(price), `Неверная ставка доставки: ${district}`);
    }

    await page.fill('[data-testid="input-coupon"]', 'VELO10');
    await page.click('[data-testid="button-apply-coupon"]');
    let lines = await getSummaryLines(page);
    assert.equal(asDigits(lines.find(([label]) => label === 'Скидка')?.[1]), '35', 'VELO10 должен давать скидку 10%');
    await page.click(`[data-testid="button-remove-${productActions.tube}"]`);
    await page.waitFor('document.body.innerText.includes("Корзина пока пуста")', 'пустая корзина после удаления');

    await addProduct(page, productActions.tube, 2);
    await addProduct(page, productActions.cassette, 2);
    await page.navigate('/cart', `[data-testid="cart-item-${productActions.tube}"]`);
    lines = await getSummaryLines(page);
    assert.equal(asDigits(lines.find(([label]) => label === 'Товары')?.[1]), '5000', 'Корзина должна проверять ровно 5 000 ₽');
    assert.equal(lines.find(([label]) => label === 'Доставка')?.[1], 'Бесплатно', 'Доставка от 5 000 ₽ должна быть бесплатной');
    assert.match(await page.text('[data-testid="text-free-delivery"]'), /Доставка бесплатна/);

    await page.click(`[data-testid="button-quantity-plus-${productActions.tube}"]`);
    await page.waitFor(`document.querySelector('[data-testid="text-quantity-${productActions.tube}"]')?.innerText === '3'`, 'увеличение количества');
    await page.click(`[data-testid="button-quantity-minus-${productActions.tube}"]`);
    await page.waitFor(`document.querySelector('[data-testid="text-quantity-${productActions.tube}"]')?.innerText === '2'`, 'уменьшение количества');

    await page.fill('[data-testid="input-coupon"]', 'VELO10');
    await page.click('[data-testid="button-apply-coupon"]');
    lines = await getSummaryLines(page);
    assert.equal(asDigits(lines.find(([label]) => label === 'Скидка')?.[1]), '500');
    assert.equal(asDigits(lines.find(([label]) => label === 'Итого')?.[1]), '4500');

    await page.fill('[data-testid="input-customer-name"]', 'А');
    await page.fill('[data-testid="input-customer-phone"]', '123');
    await page.fill('[data-testid="input-delivery-address"]', 'дом');
    await page.click('[data-testid="button-submit-order"]');
    await page.waitFor('document.querySelector("form")?.innerText.includes("Введите имя")', 'ошибка валидации имени');
    assert.equal(await page.evaluate('JSON.parse(localStorage.getItem("velodvizh:demo-orders:v1") || "[]").length'), 0, 'Невалидная форма не должна создавать заказ');

    await page.fill('[data-testid="input-customer-name"]', 'Алексей');
    await page.fill('[data-testid="input-customer-phone"]', '+7 913 555-24-80');
    await page.fill('[data-testid="input-delivery-address"]', 'улица Ленина, дом 20');
    await page.click('[data-testid="button-submit-order"]');
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"text-order-number\\"]"))', 'подтверждение заказа');
    const orderId = await page.text('[data-testid="text-order-number"]');
    assert.match(orderId, /^VD-/);
    const order = await page.evaluate('JSON.parse(localStorage.getItem("velodvizh:demo-orders:v1") || "[]")[0]');
    assert.equal(order.id, orderId);
    assert.equal(order.subtotal, 5000);
    assert.equal(order.discount, 500);
    assert.equal(order.delivery, 0);
    assert.equal(order.total, 4500);

    await page.navigate(`/order/accepted/${orderId}`, '[data-testid="text-order-number"]');
    assert.equal(await page.text('[data-testid="text-order-number"]'), orderId, 'Подтверждение должно восстановиться после перезагрузки');
  } finally {
    await page.close();
  }
});

test('booking offers seven weekdays and ten slots, validates fields, and restores confirmation', { timeout: 120000 }, async () => {
  const page = await openBrowser('/booking');
  try {
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"group-booking-dates\\"]"))', 'форма записи');
    await page.evaluate('localStorage.clear()');

    const dateValues = await page.evaluate(`Array.from(document.querySelectorAll('[data-testid="group-booking-dates"] button'))
      .map((button) => button.dataset.testid.replace('button-booking-date-', ''))`);
    assert.equal(dateValues.length, 7, 'Календарь должен показывать семь рабочих дней');
    assert.equal(new Set(dateValues).size, 7);
    assert.ok(dateValues.every((date) => {
      const day = new Date(`${date}T12:00:00`).getDay();
      return day !== 0 && day !== 6;
    }), 'В календаре не должно быть выходных');

    const times = await page.evaluate(`Array.from(document.querySelectorAll('[data-testid="group-booking-times"] button'))
      .map((button) => button.innerText.trim())`);
    assert.deepEqual(times, ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']);

    await page.fill('[data-testid="input-booking-name"]', 'А');
    await page.fill('[data-testid="input-booking-phone"]', '123');
    await page.click('[data-testid="button-submit-booking"]');
    await page.waitFor('document.querySelector("form")?.innerText.includes("Введите имя")', 'ошибка валидации имени');
    assert.equal(await page.evaluate('JSON.parse(localStorage.getItem("velodvizh:demo-bookings:v1") || "[]").length'), 0);

    const chosenDate = dateValues.at(-1);
    await page.click(`[data-testid="button-booking-date-${chosenDate}"]`);
    await page.click('[data-testid="button-booking-time-18-00"]');
    await page.fill('[data-testid="input-booking-name"]', 'Иван Петров');
    await page.fill('[data-testid="input-booking-phone"]', '+7 913 555-24-80');
    await page.click('[data-testid="button-submit-booking"]');
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"text-booking-number\\"]"))', 'подтверждение записи');

    const bookingId = await page.text('[data-testid="text-booking-number"]');
    assert.match(bookingId, /^VM-/);
    const booking = await page.evaluate('JSON.parse(localStorage.getItem("velodvizh:demo-bookings:v1") || "[]")[0]');
    assert.equal(booking.id, bookingId);
    assert.equal(booking.name, 'Иван Петров');
    assert.equal(booking.phone, '+7 913 555-24-80');
    assert.equal(booking.date, chosenDate);
    assert.equal(booking.time, '18:00');

    await page.navigate(`/booking/confirmed/${bookingId}`, '[data-testid="text-booking-number"]');
    assert.equal(await page.text('[data-testid="text-booking-number"]'), bookingId, 'Подтверждение должно восстановиться после перезагрузки');
  } finally {
    await page.close();
  }
});
