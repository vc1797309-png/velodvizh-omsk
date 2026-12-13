export function PageSkeleton() {
  return (
    <main className="page-wrap min-h-[70vh] py-12" aria-label="Загрузка страницы">
      <div className="skeleton h-3 w-28 rounded-full" />
      <div className="skeleton mt-7 h-16 max-w-xl rounded-2xl" />
      <div className="skeleton mt-4 h-5 max-w-md rounded-full" />
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((item) => <div key={item} className="skeleton h-64 rounded-2xl" />)}
      </div>
    </main>
  );
}
