import { useState } from "react";

export default function SearchBar({ onSearch }){
  const [location, setLocation] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [guests, setGuests] = useState(1);

  return (
    <div className="grid sm:grid-cols-5 gap-2 items-end">
      <label className="grid gap-1">Location
        <input value={location} onChange={e=>setLocation(e.target.value)} className="border rounded px-3 py-2" />
      </label>
      <label className="grid gap-1">Start
        <input type="date" value={start} onChange={e=>setStart(e.target.value)} className="border rounded px-3 py-2" />
      </label>
      <label className="grid gap-1">End
        <input type="date" value={end} onChange={e=>setEnd(e.target.value)} className="border rounded px-3 py-2" />
      </label>
      <label className="grid gap-1">Guests
        <input type="number" min={1} value={guests} onChange={e=>setGuests(Number(e.target.value))} className="border rounded px-3 py-2" />
      </label>
      <button onClick={()=>onSearch({ location, start, end, guests })} className="px-4 py-2 border rounded">Search</button>
    </div>
  );
}
