import { useState } from 'react';
import { 
  Shield, 
  Car, 
  Utensils, 
  Wifi, 
  Camera, 
  Headphones, 
  MapPin, 
  Clock, 
  Star,
  CheckCircle,
  Search,
  Filter
} from 'lucide-react';

const services = [
  {
    id: 1,
    title: "Airport Transfer Service",
    category: "Transportation",
    price: 45,
    duration: "30-60 min",
    rating: 4.8,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=500&h=300&fit=crop",
    description: "Professional airport transfers with meet & greet service",
    features: ["Meet & Greet", "Luggage Assistance", "Flight Tracking", "Child Seats Available"],
    provider: "Elite Transfers Co."
  },
  {
    id: 2,
    title: "Private Chef Experience",
    category: "Dining",
    price: 120,
    duration: "3-4 hours",
    rating: 4.9,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=300&fit=crop",
    description: "Personal chef service for intimate dining experiences",
    features: ["Custom Menu", "Wine Pairing", "Cleanup Included", "Dietary Accommodations"],
    provider: "Chef's Table Services"
  },
  {
    id: 3,
    title: "Professional Photography",
    category: "Photography",
    price: 200,
    duration: "2-3 hours",
    rating: 4.7,
    reviews: 89,
    image: "https://images.unsplash.com/photo-1501594907352-04dda4eb1288?w=500&h=300&fit=crop",
    description: "Professional photo sessions for special moments",
    features: ["High-Res Photos", "Photo Editing", "Multiple Locations", "Same Day Delivery"],
    provider: "Lens & Light Studio"
  },
  {
    id: 4,
    title: "Concierge Services",
    category: "Lifestyle",
    price: 75,
    duration: "24/7 Available",
    rating: 4.9,
    reviews: 312,
    image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=500&h=300&fit=crop",
    description: "Personal concierge for all your travel needs",
    features: ["Restaurant Reservations", "Event Tickets", "Local Recommendations", "Emergency Support"],
    provider: "VIP Concierge Group"
  },
  {
    id: 5,
    title: "Wellness & Spa Services",
    category: "Wellness",
    price: 150,
    duration: "2-4 hours",
    rating: 4.8,
    reviews: 178,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500&h=300&fit=crop",
    description: "In-room spa and wellness treatments",
    features: ["Massage Therapy", "Facial Treatments", "Aromatherapy", "Mobile Spa Setup"],
    provider: "Serenity Spa Services"
  },
  {
    id: 6,
    title: "Tech Support & Setup",
    category: "Technology",
    price: 60,
    duration: "1-2 hours",
    rating: 4.6,
    reviews: 95,
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=500&h=300&fit=crop",
    description: "Professional tech support for all your devices",
    features: ["Device Setup", "WiFi Configuration", "Software Installation", "Troubleshooting"],
    provider: "Tech Solutions Pro"
  },
  {
    id: 7,
    title: "Event Planning & Coordination",
    category: "Events",
    price: 300,
    duration: "Full Service",
    rating: 4.9,
    reviews: 67,
    image: "https://images.unsplash.com/photo-1519167758481-83f142b8fb9e?w=500&h=300&fit=crop",
    description: "Complete event planning and coordination services",
    features: ["Venue Selection", "Vendor Management", "Timeline Planning", "Day-of Coordination"],
    provider: "Perfect Events Co."
  },
  {
    id: 8,
    title: "Security & Safety Services",
    category: "Security",
    price: 100,
    duration: "24/7 Available",
    rating: 4.8,
    reviews: 145,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=300&fit=crop",
    description: "Professional security services for peace of mind",
    features: ["Personal Security", "Property Monitoring", "Emergency Response", "Background Checks"],
    provider: "SecureGuard Services"
  }
];

const categories = [
  "All Services",
  "Transportation",
  "Dining", 
  "Photography",
  "Lifestyle",
  "Wellness",
  "Technology",
  "Events",
  "Security"
];

const serviceIcons = {
  "Transportation": Car,
  "Dining": Utensils,
  "Photography": Camera,
  "Lifestyle": Headphones,
  "Wellness": Shield,
  "Technology": Wifi,
  "Events": Star,
  "Security": Shield
};

export default function Services() {
  const [selectedCategory, setSelectedCategory] = useState("All Services");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 300]);
  const [favorites, setFavorites] = useState(new Set());

  const filteredServices = services.filter(service => {
    const matchesCategory = selectedCategory === "All Services" || service.category === selectedCategory;
    const matchesSearch = service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = service.price >= priceRange[0] && service.price <= priceRange[1];
    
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
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Premium Services</h1>
          <p className="text-xl text-gray-600">Enhance your stay with our curated services</p>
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
                  placeholder="Search services..."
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
                max="300"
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
            Showing {filteredServices.length} of {services.length} services
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map(service => {
            const IconComponent = serviceIcons[service.category] || Star;
            
            return (
              <div key={service.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
                {/* Image */}
                <div className="relative">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-48 object-cover"
                  />
                  <button
                    onClick={() => toggleFavorite(service.id)}
                    className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                  >
                    <Star 
                      className={`w-5 h-5 ${
                        favorites.has(service.id) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-400'
                      }`} 
                    />
                  </button>
                  <div className="absolute top-4 left-4">
                    <div className="flex items-center bg-white rounded-full px-3 py-1 shadow-md">
                      <IconComponent className="w-4 h-4 text-red-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700">
                        {service.category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {service.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-2">
                        by {service.provider}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        ${service.price}
                      </div>
                      <div className="text-sm text-gray-500">starting price</div>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {service.description}
                  </p>

                  {/* Features */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">What's included:</h4>
                    <div className="grid grid-cols-2 gap-1">
                      {service.features.slice(0, 4).map((feature, index) => (
                        <div key={index} className="flex items-center text-xs text-gray-600">
                          <CheckCircle className="w-3 h-3 text-green-500 mr-1 flex-shrink-0" />
                          <span className="truncate">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>{service.duration}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>Available in your area</span>
                    </div>
                  </div>

                  {/* Rating and Book Button */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                      <span className="font-medium text-gray-900">{service.rating}</span>
                      <span className="text-gray-500 ml-1">({service.reviews} reviews)</span>
                    </div>
                    <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                      Book Service
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No services found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search criteria</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All Services");
                setPriceRange([0, 300]);
              }}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Service Categories Overview */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Service Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {categories.slice(1).map(category => {
              const IconComponent = serviceIcons[category] || Star;
              return (
                <div key={category} className="bg-white rounded-xl p-4 text-center hover:shadow-md transition-shadow cursor-pointer">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <IconComponent className="w-6 h-6 text-red-500" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{category}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
