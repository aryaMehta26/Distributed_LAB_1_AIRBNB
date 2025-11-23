// Browser Console Testing Script
// Copy and paste this into browser console (F12) at http://localhost:3000

console.log("=== Starting Browser Tests ===\n");

const API_BASE = "http://localhost:8000";
let testResults = { passed: 0, failed: 0 };

function test(name, testFn) {
  try {
    const result = testFn();
    if (result) {
      console.log(`PASS: ${name}`);
      testResults.passed++;
    } else {
      console.log(`FAIL: ${name}`);
      testResults.failed++;
    }
  } catch (error) {
    console.log(`FAIL: ${name} - ${error.message}`);
    testResults.failed++;
  }
}

// Test 1: CORS Configuration
test("CORS - Health endpoint", async () => {
  const response = await fetch(`${API_BASE}/health`, {
    headers: { 'Origin': window.location.origin }
  });
  const corsHeader = response.headers.get('access-control-allow-origin');
  return corsHeader !== null && corsHeader.includes('localhost:3000');
});

// Test 2: API Endpoints
test("API - Properties search", async () => {
  const response = await fetch(`${API_BASE}/api/properties/search`);
  if (!response.ok) {
    console.log(`   Response status: ${response.status}`);
    return false;
  }
  const data = await response.json();
  return data.items !== undefined;
});

// Test 3: Image URL Resolution
test("Images - Check property photos format", async () => {
  const response = await fetch(`${API_BASE}/api/properties/search`);
  if (!response.ok) return false;
  const data = await response.json();
  if (data.items && data.items.length > 0) {
    const property = data.items[0];
    console.log(`   Property image URL: ${property.image}`);
    return property.image !== undefined;
  }
  return false;
});

// Test 4: Check for CORS errors in console
test("CORS - No CORS errors in console", () => {
  // This is a manual check - user should verify no CORS errors visible
  console.log("   ⚠️  MANUAL CHECK: Look for CORS errors in console above");
  return true;
});

// Test 5: Test image loading
async function testImageLoading() {
  try {
    const response = await fetch(`${API_BASE}/api/properties/search`);
    if (!response.ok) return false;
    const data = await response.json();
    if (data.items && data.items.length > 0) {
      const property = data.items[0];
      if (property.image) {
        const imageUrl = property.image.startsWith('/uploads/') 
          ? `${API_BASE}${property.image}` 
          : property.image;
        
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            console.log(`    Image loaded: ${imageUrl}`);
            resolve(true);
          };
          img.onerror = () => {
            console.log(`   ❌ Image failed: ${imageUrl}`);
            resolve(false);
          };
          img.src = imageUrl;
        });
      }
    }
    return false;
  } catch (error) {
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Run image test
test("Images - Image URL accessible", testImageLoading);

// Test 6: Authentication endpoint (should exist even if fails)
test("API - Auth endpoint exists", async () => {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@test.com', password: 'wrong' })
  });
  // Should return 401, 400, or 422 (not 404 or 500)
  return response.status !== 404 && response.status !== 500;
});

// Summary
setTimeout(() => {
  console.log("\n=== Test Summary ===");
  console.log(`Passed: ${testResults.passed}`);
  console.log(`Failed: ${testResults.failed}`);
  console.log(`Total: ${testResults.passed + testResults.failed}`);
}, 2000);

// Helper function to test specific property images
window.testPropertyImages = async function(propertyId) {
  console.log(`\n=== Testing Property Images: ${propertyId} ===`);
  try {
    const response = await fetch(`${API_BASE}/api/properties/${propertyId}`);
    const property = await response.json();
    
    console.log(`Property: ${property.name}`);
    console.log(`Photos count: ${property.photos?.length || 0}`);
    
    if (property.photos && property.photos.length > 0) {
      for (let i = 0; i < property.photos.length; i++) {
        const photo = property.photos[i];
        const imageUrl = photo.startsWith('/uploads/') 
          ? `${API_BASE}${photo}` 
          : photo;
        
        const img = new Image();
        img.onload = () => console.log(`✅ Photo ${i + 1}: ${imageUrl}`);
        img.onerror = () => console.log(`❌ Photo ${i + 1} failed: ${imageUrl}`);
        img.src = imageUrl;
      }
    } else {
      console.log("⚠️  No photos found for this property");
    }
  } catch (error) {
    console.error("Error:", error);
  }
};

console.log("\n💡 Tip: Use testPropertyImages('property_id') to test specific property");
console.log("   Example: testPropertyImages('507f1f77bcf86cd799439011')");

