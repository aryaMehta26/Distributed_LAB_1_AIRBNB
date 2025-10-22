-- Airbnb Clone Database Setup Script
-- Run this script to create the database and tables

-- Create database
CREATE DATABASE IF NOT EXISTS airbnb;
USE airbnb;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role ENUM('TRAVELER', 'OWNER') NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    about TEXT,
    city VARCHAR(100),
    state VARCHAR(50),
    country VARCHAR(100),
    languages JSON,
    gender ENUM('MALE', 'FEMALE', 'OTHER'),
    avatar_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Properties table
CREATE TABLE IF NOT EXISTS properties (
    id INT PRIMARY KEY AUTO_INCREMENT,
    owner_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT,
    photos JSON,
    amenities JSON,
    price DECIMAL(10,2) NOT NULL,
    bedrooms INT,
    bathrooms INT,
    availability JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    property_id INT NOT NULL,
    traveler_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    guests INT NOT NULL,
    status ENUM('PENDING', 'ACCEPTED', 'CANCELLED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (traveler_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Favorites table
CREATE TABLE IF NOT EXISTS favorites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    traveler_id INT NOT NULL,
    property_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (traveler_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    UNIQUE KEY unique_favorite (traveler_id, property_id)
);

-- Insert sample data
INSERT INTO users (role, name, email, password_hash, city, state, country) VALUES
('TRAVELER', 'John Doe', 'john@example.com', '$2b$10$example_hash_1', 'San Jose', 'CA', 'US'),
('OWNER', 'Jane Smith', 'jane@example.com', '$2b$10$example_hash_2', 'San Francisco', 'CA', 'US');

INSERT INTO properties (owner_id, name, type, location, description, price, bedrooms, bathrooms, amenities) VALUES
(2, 'Cozy Downtown Apartment', 'Apartment', 'San Francisco, CA', 'Beautiful apartment in the heart of the city', 150.00, 1, 1, '["WiFi", "Kitchen", "Washer"]'),
(2, 'Modern Loft', 'Loft', 'San Francisco, CA', 'Spacious loft with city views', 200.00, 2, 2, '["WiFi", "Kitchen", "Parking", "Gym"]');

-- Show created tables
SHOW TABLES;
