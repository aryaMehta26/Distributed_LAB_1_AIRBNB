# Database Setup Scripts

This directory contains scripts to set up the Airbnb Clone database.

## Setup Instructions

1. Make sure MySQL is running on your system
2. Update the database credentials in the environment files:
   - `server/env.example` → `server/.env`
   - `agent/env.example` → `agent/.env`

3. Run the database setup script:
   ```bash
   mysql -u root -p < scripts/setup_database.sql
   ```

## Database Schema

The database includes the following tables:

- **users**: Stores traveler and owner account information
- **properties**: Stores property listings with details and amenities
- **bookings**: Manages booking requests and their status
- **favorites**: Tracks traveler's favorite properties

## Sample Data

The setup script includes sample data for testing:
- 2 users (1 traveler, 1 owner)
- 2 properties owned by the owner
- Proper foreign key relationships

## Environment Variables

Make sure to set these environment variables:

### Server (.env)
```
PORT=4000
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=yourpassword
MYSQL_DB=airbnb
SESSION_SECRET=changeme
```

### Agent (.env)
```
PORT=8000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=airbnb
OPENAI_API_KEY=your_key_here
TAVILY_API_KEY=optional_if_used
```
