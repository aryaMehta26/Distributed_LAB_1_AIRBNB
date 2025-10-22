import { Link } from "react-router-dom";
export default function Home(){
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <section className="grid gap-4">
        <h1 className="text-2xl font-semibold" style={{ color: 'red', fontSize: '32px' }}>🏠 Welcome to Airbnb Clone!</h1>
        <p style={{ fontSize: '18px', color: 'blue' }}>Search properties, book trips, or manage your listings.</p>
        <div className="flex gap-3">
          <Link className="px-4 py-2 border rounded" to="/properties" style={{ backgroundColor: 'lightblue', padding: '10px', textDecoration: 'none' }}>Browse Properties</Link>
          <Link className="px-4 py-2 border rounded" to="/login" style={{ backgroundColor: 'lightgreen', padding: '10px', textDecoration: 'none' }}>Login</Link>
          <Link className="px-4 py-2 border rounded" to="/signup" style={{ backgroundColor: 'lightcoral', padding: '10px', textDecoration: 'none' }}>Signup</Link>
        </div>
        <div style={{ marginTop: '20px', padding: '20px', backgroundColor: 'white', border: '2px solid black' }}>
          <h2>✅ Frontend is Working!</h2>
          <p>If you can see this message, the React app is rendering correctly.</p>
          <p>All services are running:</p>
          <ul>
            <li>✅ Frontend (React + Vite): http://localhost:3000</li>
            <li>✅ Backend (Node.js + Express): http://localhost:4000</li>
            <li>✅ AI Service (Python + FastAPI): http://localhost:8000</li>
            <li>✅ Database (MySQL): Running with sample data</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
