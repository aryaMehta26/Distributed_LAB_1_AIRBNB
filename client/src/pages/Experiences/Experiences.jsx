import { useState } from 'react';
import { Star, MapPin, Clock, Users, Heart, Filter, Search } from 'lucide-react';

const experiences = [
  {
    id: 1,
    title: "Wine Tasting in Napa Valley",
    location: "Napa Valley, CA",
    price: 89,
    duration: "3 hours",
    groupSize: "2-8 people",
    rating: 4.9,
    reviews: 127,
    image: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=500&h=300&fit=crop",
    category: "Food & Drink",
    host: "Sarah's Wine Tours",
    description: "Experience the finest wines of Napa Valley with a local sommelier"
  },
  {
    id: 2,
    title: "Photography Walk in San Francisco",
    location: "San Francisco, CA",
    price: 45,
    duration: "2 hours",
    groupSize: "1-6 people",
    rating: 4.8,
    reviews: 89,
    image: "https://images.unsplash.com/photo-1501594907352-04dda4eb1288?w=500&h=300&fit=crop",
    category: "Arts & Culture",
    host: "Mike's Photo Tours",
    description: "Capture the beauty of SF with professional photography guidance"
  },
  {
    id: 3,
    title: "Cooking Class: Italian Cuisine",
    location: "Little Italy, NYC",
    price: 75,
    duration: "4 hours",
    groupSize: "4-12 people",
    rating: 4.9,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=300&fit=crop",
    category: "Food & Drink",
    host: "Mama Rosa's Kitchen",
    description: "Learn authentic Italian recipes from a local chef"
  },
  {
    id: 4,
    title: "Hiking Adventure in Yosemite",
    location: "Yosemite National Park, CA",
    price: 120,
    duration: "6 hours",
    groupSize: "2-10 people",
    rating: 4.7,
    reviews: 203,
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500&h=300&fit=crop",
    category: "Outdoor",
    host: "Mountain Guides Co.",
    description: "Explore breathtaking trails with an experienced guide"
  },
  {
    id: 5,
    title: "Street Art Tour in Miami",
    location: "Wynwood, Miami, FL",
    price: 35,
    duration: "2.5 hours",
    groupSize: "1-8 people",
    rating: 4.6,
    reviews: 94,
    image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=500&h=300&fit=crop",
    category: "Arts & Culture",
    host: "Art District Tours",
    description: "Discover vibrant street art and local artists"
  },
  {
    id: 6,
    title: "Sailing Experience in Key West",
    location: "Key West, FL",
    price: 150,
    duration: "4 hours",
    groupSize: "2-6 people",
    rating: 4.9,
    reviews: 78,
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&h=300&fit=crop",
    category: "Outdoor",
    host: "Sunset Sailing Co.",
    description: "Sail the beautiful waters of Key West at sunset"
  }
];

const categories = [
  "All Categories",
  "Food & Drink", 
  "Arts & Culture",
  "Outdoor",
  "Wellness",
  "Entertainment"
];

export default function Experiences() {
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 200]);
  const [favorites, setFavorites] = useState(new Set());

  const filteredExperiences = experiences.filter(exp => {
    const matchesCategory = selectedCategory === "All Categories" || exp.category === selectedCategory;
    const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         exp.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = exp.price >= priceRange[0] && exp.price <= priceRange[1];
    
    return matchesCategory && matchesSearch && matchesPrice;
  });

  const toggleFavorite = (id) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Experiences</h1>
          <p className="text-xl text-gray-600">Discover unique activities and local experiences</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search experiences..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Price:</span>
                <span className="text-sm font-medium">${priceRange[0]} - ${priceRange[1]}</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full mt-2"
              />
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredExperiences.length} of {experiences.length} experiences
          </p>
        </div>

        {/* Experiences Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredExperiences.map(experience => (
            <div key={experience.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
              {/* Image */}
              <div className="relative">
                <img
                  src={experience.image}
                  alt={experience.title}
                  className="w-full h-48 object-cover"
                />
                <button
                  onClick={() => toggleFavorite(experience.id)}
                  className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                >
                  <Heart 
                    className={`w-5 h-5 ${
                      favorites.has(experience.id) 
                        ? 'text-red-500 fill-current' 
                        : 'text-gray-400'
                    }`} 
                  />
                </button>
                <div className="absolute top-4 left-4">
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {experience.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {experience.title}
                    </h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="text-sm">{experience.location}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      ${experience.price}
                    </div>
                    <div className="text-sm text-gray-500">per person</div>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {experience.description}
                </p>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>{experience.duration}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{experience.groupSize}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2">Hosted by</span>
                    <span className="font-medium">{experience.host}</span>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                    <span className="font-medium text-gray-900">{experience.rating}</span>
                    <span className="text-gray-500 ml-1">({experience.reviews} reviews)</span>
                  </div>
                  <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredExperiences.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No experiences found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search criteria</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All Categories");
                setPriceRange([0, 200]);
              }}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
