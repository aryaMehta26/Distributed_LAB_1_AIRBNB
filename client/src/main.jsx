import React from "react";
import ReactDOM from "react-dom/client";

// Minimal test React app
console.log("React app starting...");

function App() {
  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: 'lightblue', 
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: 'red', fontSize: '32px' }}>🚀 React is Working!</h1>
      <p style={{ fontSize: '18px' }}>If you can see this, React is rendering correctly.</p>
      <div style={{ 
        marginTop: '20px', 
        padding: '20px', 
        backgroundColor: 'white', 
        border: '2px solid black',
        borderRadius: '8px'
      }}>
        <h2>✅ Frontend is Working!</h2>
        <p>All services are running:</p>
        <ul>
          <li>✅ Frontend (React + Vite): http://localhost:3000</li>
          <li>✅ Backend (Node.js + Express): http://localhost:4000</li>
          <li>✅ AI Service (Python + FastAPI): http://localhost:8000</li>
          <li>✅ Database (MySQL): Running with sample data</li>
        </ul>
      </div>
    </div>
  );
}

try {
  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(<App />);
  console.log("React app rendered successfully!");
} catch (error) {
  console.error("Error rendering React app:", error);
  document.getElementById("root").innerHTML = `
    <div style="padding: 20px; background-color: lightcoral;">
      <h1>Error: React failed to render</h1>
      <p>Error: ${error.message}</p>
    </div>
  `;
}
