export default function CatalogLoading() {
  return (
    <div className="container-x py-10" aria-busy="true" aria-label="Loading catalog">
      <div className="skeleton h-12 w-64" />
      <div className="skeleton mt-6 h-14 w-full" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="panel">
            <div className="skeleton aspect-[4/3]" />
            <div className="space-y-3 p-4">
              <div className="skeleton h-3 w-1/3" />
              <div className="skeleton h-6 w-4/5" />
              <div className="skeleton h-8 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
