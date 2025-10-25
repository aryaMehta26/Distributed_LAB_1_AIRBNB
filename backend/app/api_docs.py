"""Enhanced API documentation"""

tags_metadata = [
    {
        "name": "Authentication",
        "description": "User registration, login, and session management. "
                      "All authenticated endpoints require JWT token in Authorization header."
    },
    {
        "name": "Properties",
        "description": "Property listing, search, and management. "
                      "Create/Update/Delete operations require OWNER role."
    },
    {
        "name": "Bookings",
        "description": "Booking creation and management. "
                      "Travelers can create bookings, owners can accept/decline."
    },
    {
        "name": "Users",
        "description": "User profile management for travelers and owners."
    },
    {
        "name": "Favorites",
        "description": "Wishlist management for travelers. Save and unsave properties."
    },
    {
        "name": "Uploads",
        "description": "Image upload for properties and user avatars. "
                      "Max file size: 10MB. Supported formats: JPG, PNG, GIF, WEBP."
    },
    {
        "name": "AI Concierge",
        "description": "AI-powered travel recommendations and itinerary planning."
    }
]

api_description = """
# Airbnb Clone API

Complete backend API for Airbnb-style booking platform.

## Features

* **Authentication**: JWT-based with role management (TRAVELER/OWNER)
* **Properties**: Full CRUD with search and filtering
* **Bookings**: Create, manage, accept/decline with availability checking
* **Profiles**: Separate traveler and owner profiles  
* **Favorites**: Wishlist functionality
* **File Upload**: Image upload with optimization
* **AI Concierge**: Travel recommendations

## Authentication

Most endpoints require authentication. Include JWT token in header:

```
Authorization: Bearer <your_jwt_token>
```

Get token from `/api/auth/login` endpoint after successful login.

## Rate Limiting

- 100 requests per minute per IP
- 1000 requests per hour per user

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error message here"
}
```

## Support

For issues, check documentation or contact support.
"""
