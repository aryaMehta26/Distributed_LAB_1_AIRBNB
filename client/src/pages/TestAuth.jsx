import { useAuth } from "../app/auth";

export default function TestAuth() {
  const { user, login, logout, ready } = useAuth();

  const handleTestLogin = async () => {
    try {
      const result = await login({ email: "traveler@example.com", password: "password123" });
      console.log("Login result:", result);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleTestLogout = () => {
    logout();
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Authentication Test Page</h1>
      
      <div className="mb-4">
        <p><strong>Ready:</strong> {ready ? "Yes" : "No"}</p>
        <p><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : "Not logged in"}</p>
        <p><strong>localStorage user:</strong> {localStorage.getItem("user") || "None"}</p>
        <p><strong>Environment:</strong> {import.meta.env.DEV ? "Development" : "Production"}</p>
        <p><strong>API Base URL:</strong> {import.meta.env.DEV ? "Relative (MSW)" : import.meta.env.VITE_API_BASE_URL}</p>
      </div>

      <div className="space-x-4">
        <button 
          onClick={handleTestLogin}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Test Login
        </button>
        <button 
          onClick={handleTestLogout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Test Logout
        </button>
      </div>
    </div>
  );
}
