import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import { trapFocus, announceToScreenReader } from "../../lib/a11y";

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

  useEffect(() => {
    function onKey(e) { 
      if (e.key === "Escape") onClose?.();
    }
    document.addEventListener("keydown", onKey); 
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (open && ref.current) {
      // Trap focus when drawer opens
      const cleanup = trapFocus(ref.current);
      // Announce to screen readers
      announceToScreenReader("AI Concierge drawer opened");
      
      return cleanup;
    }
  }, [open]);

  if (!open) return null;

  async function submit(){
    setLoading(true);
    
    // Mock AI response for now
    const mockResponse = {
      itinerary: [
        {
          date: form.startDate,
          morning: [
            { title: "Local Market Visit", tags: ["cultural", "food"], duration: "2h" }
          ],
          afternoon: [
            { title: "City Walking Tour", tags: ["sightseeing", "outdoor"], duration: "3h" }
          ],
          evening: [
            { title: "Local Restaurant", tags: ["dining", "cultural"], duration: "2h" }
          ]
        }
      ],
      restaurants: [
        { name: "Local Bistro", dietary: form.dietary.split(","), priceTier: form.budget, address: "123 Main St" }
      ],
      packing: [
        "comfortable walking shoes",
        "weather-appropriate clothing", 
        "camera",
        "travel documents"
      ]
    };
    
    // Simulate API delay
    setTimeout(() => {
      setResp(mockResponse);
      setLoading(false);
    }, 2000);
  }

  return (
    <div role="dialog" aria-modal className="fixed inset-0 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div ref={ref} className="relative z-10 w-full max-w-md h-full bg-white p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">AI Concierge</h2>
          <button 
            onClick={onClose} 
            aria-label="Close AI Concierge drawer" 
            className="icon-btn"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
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
