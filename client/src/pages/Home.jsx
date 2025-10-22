import { Link } from "react-router-dom";
export default function Home(){
  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Welcome to Airbnb Clone</h1>
      <p>Search properties, book trips, or manage your listings.</p>
      <div className="flex gap-3">
        <Link className="px-4 py-2 border rounded" to="/properties">Browse Properties</Link>
        <Link className="px-4 py-2 border rounded" to="/login">Login</Link>
        <Link className="px-4 py-2 border rounded" to="/signup">Signup</Link>
      </div>
    </section>
  );
}
