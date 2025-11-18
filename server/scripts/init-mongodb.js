// MongoDB initialization script
// This script runs when MongoDB container starts for the first time

// Switch to the airbnb_db database
db = db.getSiblingDB('airbnb_db');

// Create collections
db.createCollection('users');
db.createCollection('properties');
db.createCollection('bookings');
db.createCollection('favorites');
db.createCollection('sessions');

// Create indexes for users collection
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ created_at: -1 });

// Create indexes for properties collection
db.properties.createIndex({ owner_id: 1 });
db.properties.createIndex({ location: "text" }); // Text search index
db.properties.createIndex({ price: 1 });
db.properties.createIndex({ type: 1 });
db.properties.createIndex({ max_guests: 1 });
db.properties.createIndex({ created_at: -1 });

// Create indexes for bookings collection
db.bookings.createIndex({ property_id: 1 });
db.bookings.createIndex({ traveler_id: 1 });
db.bookings.createIndex({ status: 1 });
db.bookings.createIndex({ start_date: 1, end_date: 1 });
db.bookings.createIndex({ created_at: -1 });

// Create compound index for availability checking
db.bookings.createIndex({ 
    property_id: 1, 
    status: 1, 
    start_date: 1, 
    end_date: 1 
});

// Create indexes for favorites collection
db.favorites.createIndex({ traveler_id: 1 });
db.favorites.createIndex({ property_id: 1 });
// Unique compound index to prevent duplicate favorites
db.favorites.createIndex({ traveler_id: 1, property_id: 1 }, { unique: true });

// Create indexes for sessions collection
db.sessions.createIndex({ user_id: 1 });
db.sessions.createIndex({ token: 1 });
db.sessions.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-deletion

print('MongoDB initialization completed!');
print('Collections created: users, properties, bookings, favorites, sessions');
print('Indexes created successfully');

