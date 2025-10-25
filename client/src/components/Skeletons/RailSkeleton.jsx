import CardSkeleton from './CardSkeleton';

export default function RailSkeleton({ title }) {
  return (
    <section className="mb-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gray-200 rounded-full animate-pulse" />
            <div className="w-9 h-9 bg-gray-200 rounded-full animate-pulse" />
          </div>
        </div>
        
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex-shrink-0 w-80">
              <CardSkeleton />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
