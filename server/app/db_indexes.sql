-- Database indexes for improved query performance

-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Properties table indexes
CREATE INDEX idx_properties_owner_id ON properties(owner_id);
CREATE INDEX idx_properties_location ON properties(location);
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_properties_created_at ON properties(created_at);

-- Bookings table indexes
CREATE INDEX idx_bookings_property_id ON bookings(property_id);
CREATE INDEX idx_bookings_traveler_id ON bookings(traveler_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(start_date, end_date);
CREATE INDEX idx_bookings_created_at ON bookings(created_at);

-- Favorites table indexes  
CREATE INDEX idx_favorites_traveler_id ON favorites(traveler_id);
CREATE INDEX idx_favorites_property_id ON favorites(property_id);

-- Composite indexes for common queries
CREATE INDEX idx_bookings_property_status ON bookings(property_id, status);
CREATE INDEX idx_properties_price_location ON properties(price, location);
