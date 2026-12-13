import frameImage from '../assets/category-frames.jpg';
import wheelImage from '../assets/category-wheels.jpg';
import drivetrainImage from '../assets/category-drivetrain.jpg';
import brakeImage from '../assets/category-brakes.jpg';
import cockpitImage from '../assets/category-cockpit.jpg';
import equipmentImage from '../assets/category-equipment.jpg';
import suspensionImage from '../assets/category-suspension.jpg';
import toolsImage from '../assets/category-tools.jpg';

export const categories = [
  { title: 'Рамы и вилки', note: 'Основа вашей сборки', image: frameImage },
  { title: 'Колёса', note: 'Лёгкость каждого круга', image: wheelImage },
  { title: 'Трансмиссия', note: 'Точная передача усилия', image: drivetrainImage },
  { title: 'Тормоза', note: 'Контроль на скорости', image: brakeImage },
  { title: 'Руль и посадка', note: 'Настройка под вас', image: cockpitImage },
  { title: 'Экипировка', note: 'Комфорт в пути', image: equipmentImage },
  { title: 'Подвеска', note: 'Плавность рельефа', image: suspensionImage },
  { title: 'Инструменты', note: 'Всё для ухода', image: toolsImage },
];

export const benefits = [
  { number: '01', title: 'Знаем Омск на колёсах', text: 'Подскажем решения для городских улиц, набережной и загородных маршрутов.' },
  { number: '02', title: 'Мастерская рядом', text: 'Бережно обслуживаем велосипед и объясняем, что действительно требует внимания.' },
  { number: '03', title: 'Подбор без спешки', text: 'Помогаем разобраться в совместимости и собрать велосипед под ваш стиль езды.' },
  { number: '04', title: 'Детали со смыслом', text: 'Выбираем компоненты за качество, ресурс и ощущение от каждой поездки.' },
];

export const navLinks = [
  { label: 'Каталог', to: '/catalog' },
  { label: 'Сервис', to: '/service' },
  { label: 'О нас', to: '/#about' },
];
