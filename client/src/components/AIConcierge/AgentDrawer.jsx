import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";

export default function AgentDrawer({ open, onClose }){
  const ref = useRef(null);
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState(null);
  const [form, setForm] = useState({
    location: "San Jose, CA",
    startDate: "2025-11-02",
    endDate: "2025-11-05",
    partyType: "family",
    guests: 4,
    budget: "$$",
    interests: "museums,parks",
    mobility: "wheelchair",
    dietary: "vegan",
    ask: "we're vegan, no long hikes, two kids"
  });

  useEffect(()=>{
    function onKey(e){ if (e.key === "Escape") onClose?.();}
    document.addEventListener("keydown", onKey); return ()=>document.removeEventListener("keydown", onKey);
  },[onClose]);

  if (!open) return null;

  async function submit(){
    setLoading(true);
    const payload = {
      booking: { location: form.location, startDate: form.startDate, endDate: form.endDate, partyType: form.partyType, guests: Number(form.guests) },
      preferences: { budget: form.budget, interests: form.interests.split(",").map(s=>s.trim()), mobility: form.mobility, dietary: form.dietary.split(",").map(s=>s.trim()) },
      ask: form.ask,
    };
    const { data } = await api.post("/agent/concierge", payload, { baseURL: import.meta.env.VITE_AGENT_API_URL });
    setResp(data);
    setLoading(false);
  }

  return (
    <div role="dialog" aria-modal className="fixed inset-0 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div ref={ref} className="relative z-10 w-full max-w-md h-full bg-white p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">AI Concierge</h2>
          <button onClick={onClose} aria-label="Close" className="px-2 py-1 border rounded">✕</button>
        </div>

        <div className="grid gap-2">
          {Object.entries({
            location: "Location",
            startDate: "Start",
            endDate: "End",
            partyType: "Party Type",
            guests: "Guests",
            budget: "Budget",
            interests: "Interests",
            mobility: "Mobility",
            dietary: "Dietary",
            ask: "Free-text ask",
          }).map(([k,label]) => (
            <label key={k} className="grid gap-1">{label}
              <input className="border rounded px-3 py-2" value={form[k]} onChange={e=>setForm(v=>({...v, [k]: e.target.value}))} />
            </label>
          ))}
          <button onClick={submit} disabled={loading} className="px-4 py-2 border rounded w-fit">{loading?"Thinking…":"Get plan"}</button>
        </div>

        {resp && (
          <div className="mt-4 grid gap-3">
            <h3 className="font-medium">Day-by-day</h3>
            {resp.itinerary?.map(day => (
              <div key={day.date} className="border rounded p-3">
                <div className="font-medium">{day.date}</div>
                {["morning","afternoon","evening"].map(slot => (
                  <div key={slot} className="mt-2">
                    <div className="text-sm text-gray-600 capitalize">{slot}</div>
                    <ul className="list-disc pl-5">
                      {day[slot]?.map((a,i)=>(<li key={i}>{a.title} {a.tags?.length?`• ${a.tags.join(", ")}`:""}</li>))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}

            <h3 className="font-medium">Restaurants</h3>
            <ul className="list-disc pl-5">{resp.restaurants?.map((r,i)=>(<li key={i}>{r.name} — {r.priceTier}</li>))}</ul>

            <h3 className="font-medium">Packing</h3>
            <ul className="list-disc pl-5">{resp.packing?.map((p,i)=>(<li key={i}>{p}</li>))}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
