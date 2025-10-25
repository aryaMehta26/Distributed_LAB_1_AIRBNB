import { http, HttpResponse } from "msw";
import list from "./data/properties-list.json";
import detail from "./data/property-detail.json";
import plan from "./data/ai-itinerary.json";

// Simple in-memory store for profile data - start with empty profiles
let travelerProfile = {
  name: "", 
  email: "traveler@example.com",
  phone: "",
  about: "",
  city: "",
  country: "", 
  state: "",
  languages: [],
  gender: "",
  avatar_url: ""
};

let ownerProfile = {
  name: "", 
  email: "owner@example.com",
  phone: "",
  about: "",
  city: "",
  country: "", 
  state: "",
  languages: [],
  gender: "",
  avatar_url: ""
};

let properties = [
  // Add some initial properties for testing
  {
    id: 1,
    name: "Sunny Cottage",
    location: "San Jose, CA",
    type: "ENTIRE_HOME",
    description: "A charming cottage in the heart of San Jose with modern amenities and a beautiful garden. Perfect for families or couples looking for a peaceful retreat.",
    amenities: ["wifi", "kitchen", "washer", "heating", "parking"],
    price: 180,
    bedrooms: 2,
    bathrooms: 1,
    maxGuests: 4,
    photos: [
      "https://picsum.photos/seed/a/1200/600",
      "https://picsum.photos/seed/b/1200/600",
      "https://picsum.photos/seed/c/1200/600",
      "https://picsum.photos/seed/d/1200/600"
    ],
    availability: [
      {
        start: "2025-12-15T00:00:00Z",
        end: "2025-12-20T00:00:00Z"
      },
      {
        start: "2025-12-25T00:00:00Z",
        end: "2025-12-30T00:00:00Z"
      }
    ],
    createdAt: "2025-01-01T00:00:00Z"
  }
]; // In-memory store for properties

export const handlers = [
  // Auth
  http.post("/api/auth/login", async ({ request }) => {
    const body = await request.json();
    const email = body.email || "";
    const role = email.includes("owner") ? "OWNER" : "TRAVELER";
    
    return HttpResponse.json({ user: { id: 1, role, name: role === "OWNER" ? "Olivia" : "Ava" } });
  }),
  http.post("/api/auth/signup", async () => HttpResponse.json({ ok: true })),
  http.post("/api/auth/logout", async () => HttpResponse.json({ ok: true })),

  // Properties
  http.get("/api/properties/search", async ({ request }) => {
    const url = new URL(request.url);
    const location = (url.searchParams.get("location") || "").toLowerCase();
    const filtered = !location ? list.items : { items: list.items.filter(p => p.location.toLowerCase().includes(location)) };
    return HttpResponse.json(filtered);
  }),
  http.get("/api/properties/:id", async ({ params }) => {
    const property = properties.find(p => p.id === Number(params.id));
    if (property) {
      return HttpResponse.json(property);
    }
    // Fallback to static data for testing
    return HttpResponse.json({ ...detail, id: Number(params.id) });
  }),
  http.post("/api/properties", async ({ request }) => {
    const body = await request.json();
    const newProperty = {
      id: Date.now(), // Simple ID generation
      ...body,
      createdAt: new Date().toISOString()
    };
    console.log("Created property:", newProperty);
    return HttpResponse.json(newProperty);
  }),
  http.put("/api/properties/:id", async ({ params, request }) => {
    const body = await request.json();
    const updatedProperty = {
      id: Number(params.id),
      ...body,
      updatedAt: new Date().toISOString()
    };
    console.log("Updated property:", updatedProperty);
    return HttpResponse.json(updatedProperty);
  }),
  http.delete("/api/properties/:id", async ({ params }) => {
    console.log("Deleted property:", params.id);
    return HttpResponse.json({ success: true });
  }),

  // Bookings
  http.post("/api/bookings", async () => HttpResponse.json({ id: 101, status: "PENDING" })),
  http.get("/api/bookings", async ({ request }) => {
    const url = new URL(request.url);
    const role = url.searchParams.get("role");
    if (role === "owner") return HttpResponse.json({ items: [{ id: 201, status: "PENDING", propertyId: 1, traveler: "Ava" }] });
    return HttpResponse.json({ items: [{ id: 101, status: "PENDING", propertyId: 1, owner: "Olivia" }] });
  }),
  http.patch("/api/bookings/:id", async ({ params, request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: Number(params.id), status: body.status || "ACCEPTED" });
  }),

  // Traveler profile
  http.get("/api/traveler/profile", async () => {
    console.log("GET traveler profile:", travelerProfile);
    return HttpResponse.json(travelerProfile);
  }),
  http.put("/api/traveler/profile", async ({ request }) => {
    const body = await request.json();
    console.log("PUT traveler profile update:", body);
    console.log("Before update:", travelerProfile);
    // Update the stored profile
    travelerProfile = { ...travelerProfile, ...body };
    console.log("After update:", travelerProfile);
    return HttpResponse.json({ ok: true, data: travelerProfile });
  }),

  // Owner profile
  http.get("/api/owner/profile", async () => {
    console.log("GET owner profile:", ownerProfile);
    return HttpResponse.json(ownerProfile);
  }),
  http.put("/api/owner/profile", async ({ request }) => {
    const body = await request.json();
    console.log("PUT owner profile update:", body);
    console.log("Before update:", ownerProfile);
    // Update the stored profile
    ownerProfile = { ...ownerProfile, ...body };
    console.log("After update:", ownerProfile);
    return HttpResponse.json({ ok: true, data: ownerProfile });
  }),

  // AI Agent (FastAPI)
  http.post("/agent/concierge", async () => HttpResponse.json(plan)),

  // File Upload
  http.post("/api/uploads", async () => {
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return a fake URL with timestamp for uniqueness
    const url = `https://picsum.photos/seed/${Date.now()}/1200/800`;
    return HttpResponse.json({ url });
  }),
];
