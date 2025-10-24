import { http, HttpResponse } from "msw";
import list from "./data/properties-list.json";
import detail from "./data/property-detail.json";
import plan from "./data/ai-itinerary.json";

// Simple in-memory store for profile data
let travelerProfile = {
  name: "Ava Johnson", 
  email: "ava@example.com",
  phone: "+1 (555) 123-4567",
  about: "I love traveling and exploring new places. Looking forward to meeting new people and experiencing different cultures.",
  city: "San Francisco",
  country: "US", 
  state: "CA",
  languages: ["English", "Spanish"],
  gender: "FEMALE",
  avatar_url: "https://picsum.photos/seed/ava/200/200"
};

let ownerProfile = {
  name: "Olivia Smith", 
  email: "owner@example.com",
  phone: "+1 (555) 987-6543",
  about: "I'm a passionate host who loves sharing beautiful spaces with travelers. I've been hosting for over 5 years and take pride in providing exceptional experiences.",
  city: "Los Angeles",
  country: "US", 
  state: "CA",
  languages: ["English", "French"],
  gender: "FEMALE",
  avatar_url: "https://picsum.photos/seed/olivia/200/200"
};

// Function to reset profiles to default state
function resetProfiles() {
  travelerProfile = {
    name: "Ava Johnson", 
    email: "ava@example.com",
    phone: "+1 (555) 123-4567",
    about: "I love traveling and exploring new places. Looking forward to meeting new people and experiencing different cultures.",
    city: "San Francisco",
    country: "US", 
    state: "CA",
    languages: ["English", "Spanish"],
    gender: "FEMALE",
    avatar_url: "https://picsum.photos/seed/ava/200/200"
  };

  ownerProfile = {
    name: "Olivia Smith", 
    email: "owner@example.com",
    phone: "+1 (555) 987-6543",
    about: "I'm a passionate host who loves sharing beautiful spaces with travelers. I've been hosting for over 5 years and take pride in providing exceptional experiences.",
    city: "Los Angeles",
    country: "US", 
    state: "CA",
    languages: ["English", "French"],
    gender: "FEMALE",
    avatar_url: "https://picsum.photos/seed/olivia/200/200"
  };
}

export const handlers = [
  // Auth
  http.post("/api/auth/login", async ({ request }) => {
    const body = await request.json();
    const email = body.email || "";
    const role = email.includes("owner") ? "OWNER" : "TRAVELER";
    
    // Reset profiles to default state for fresh login
    resetProfiles();
    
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
    return HttpResponse.json({ ...detail, id: Number(params.id) });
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
  http.get("/api/traveler/profile", async () => HttpResponse.json(travelerProfile)),
  http.put("/api/traveler/profile", async ({ request }) => {
    const body = await request.json();
    console.log("Traveler profile update:", body);
    // Update the stored profile
    travelerProfile = { ...travelerProfile, ...body };
    return HttpResponse.json({ ok: true, data: travelerProfile });
  }),

  // Owner profile
  http.get("/api/owner/profile", async () => HttpResponse.json(ownerProfile)),
  http.put("/api/owner/profile", async ({ request }) => {
    const body = await request.json();
    console.log("Owner profile update:", body);
    // Update the stored profile
    ownerProfile = { ...ownerProfile, ...body };
    return HttpResponse.json({ ok: true, data: ownerProfile });
  }),

  // AI Agent (FastAPI)
  http.post("/agent/concierge", async () => HttpResponse.json(plan)),
];
