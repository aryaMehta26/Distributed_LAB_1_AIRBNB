import { useState, useRef, useEffect } from "react";

export default function SearchBar({ onSearch }){
  const [location, setLocation] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [guests, setGuests] = useState(1);
  const [activeSegment, setActiveSegment] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setActiveSegment(null);
        document.activeElement?.blur();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearch = () => {
    const searchParams = {
      location: location || undefined,
      guests: guests
    };
    
    // Only add date parameters if they have values
    if (start) searchParams.start = start;
    if (end) searchParams.end = end;
    
    onSearch(searchParams);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      <div className="search-bar bg-white" ref={searchRef}>
        {/* Where Segment */}
        <div className="segment flex-1 min-w-0">
          <label className="block text-xs font-medium text-gray-900 mb-1">
            Where
          </label>
          <input
            type="text"
            placeholder="Search destinations"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onFocus={() => setActiveSegment("where")}
            onBlur={() => setActiveSegment(null)}
            onKeyPress={handleKeyPress}
            className="w-full text-sm placeholder-gray-500 focus:outline-none"
          />
        </div>

        {/* Check in Segment */}
        <div className="segment flex-1 min-w-0">
          <label className="block text-xs font-medium text-gray-900 mb-1">
            Check in
          </label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            onFocus={() => setActiveSegment("checkin")}
            onBlur={() => setActiveSegment(null)}
            onKeyPress={handleKeyPress}
            className="w-full text-sm focus:outline-none"
          />
        </div>

        {/* Check out Segment */}
        <div className="segment flex-1 min-w-0">
          <label className="block text-xs font-medium text-gray-900 mb-1">
            Check out
          </label>
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            onFocus={() => setActiveSegment("checkout")}
            onBlur={() => setActiveSegment(null)}
            onKeyPress={handleKeyPress}
            className="w-full text-sm focus:outline-none"
          />
        </div>

        {/* Who Segment */}
        <div className="segment flex-1 min-w-0">
          <label className="block text-xs font-medium text-gray-900 mb-1">
            Who
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setGuests(Math.max(1, guests - 1))}
              className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
              aria-label="Decrease guests"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            <span className="text-sm min-w-0">{guests} guest{guests !== 1 ? 's' : ''}</span>
            <button
              onClick={() => setGuests(guests + 1)}
              className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
              aria-label="Increase guests"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          onKeyPress={handleKeyPress}
          className="ml-2 w-12 h-12 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
          aria-label="Search"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
