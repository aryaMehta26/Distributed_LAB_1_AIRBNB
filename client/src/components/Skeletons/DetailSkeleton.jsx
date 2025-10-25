export default function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-white animate-pulse">
      {/* Image Gallery Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-hidden">
        <div className="md:col-span-1 bg-gray-200" />
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-200" />
          <div className="bg-gray-200" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="mb-6">
              <div className="h-8 bg-gray-200 rounded mb-2 w-3/4" />
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded w-8" />
                  <div className="h-4 bg-gray-200 rounded w-20" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-2" />
                <div className="h-4 bg-gray-200 rounded w-24" />
              </div>
            </div>

            {/* Host Info */}
            <div className="border-t border-b py-6 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div>
                  <div className="h-4 bg-gray-200 rounded mb-1 w-32" />
                  <div className="h-3 bg-gray-200 rounded w-20" />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
              </div>
            </div>

            {/* Amenities */}
            <div className="mb-6">
              <div className="h-6 bg-gray-200 rounded mb-4 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded w-20" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="h-6 bg-gray-200 rounded w-16" />
                    <div className="h-4 bg-gray-200 rounded w-12 mt-1" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-4 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded w-8" />
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="h-3 bg-gray-200 rounded mb-1 w-12" />
                      <div className="h-10 bg-gray-200 rounded" />
                    </div>
                    <div>
                      <div className="h-3 bg-gray-200 rounded mb-1 w-16" />
                      <div className="h-10 bg-gray-200 rounded" />
                    </div>
                  </div>
                  
                  <div>
                    <div className="h-3 bg-gray-200 rounded mb-1 w-12" />
                    <div className="h-10 bg-gray-200 rounded" />
                  </div>
                </div>

                <div className="h-12 bg-gray-200 rounded mb-2" />
                <div className="h-3 bg-gray-200 rounded w-32 mx-auto" />

                <div className="mt-4 pt-4 border-t">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-24" />
                      <div className="h-3 bg-gray-200 rounded w-12" />
                    </div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-20" />
                      <div className="h-3 bg-gray-200 rounded w-8" />
                    </div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-16" />
                      <div className="h-3 bg-gray-200 rounded w-10" />
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <div className="h-4 bg-gray-200 rounded w-12" />
                      <div className="h-4 bg-gray-200 rounded w-16" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
