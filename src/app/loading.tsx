export default function Loading() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="animate-pulse">
          <div className="h-4 w-24 rounded bg-gray-200" />

          <div className="mt-6 h-9 w-64 rounded bg-gray-200" />

          <div className="mt-3 h-4 w-96 max-w-full rounded bg-gray-200" />

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-32 rounded-xl border border-gray-200 bg-white"
              />
            ))}
          </div>

          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-36 rounded-xl border border-gray-200 bg-white"
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}