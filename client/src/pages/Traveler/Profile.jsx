import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function TravelerProfile(){
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey:["travelerProfile"], queryFn: async()=> (await api.get("/api/traveler/profile")).data });
  const { register, handleSubmit, reset } = useForm({ defaultValues: data });

  const m = useMutation({
    mutationFn: async (values)=> (await api.put("/api/traveler/profile", values)).data,
    onSuccess:()=> qc.invalidateQueries({ queryKey:["travelerProfile"] })
  });

  if (!data) return null;
  return (
    <form onSubmit={handleSubmit(m.mutate)} className="max-w-lg grid gap-3">
      <h1 className="text-xl font-semibold">Profile</h1>
      <label>Name<input className="border rounded px-3 py-2 w-full" defaultValue={data.name} {...register("name")} /></label>
      <label>Country
        <select className="border rounded px-3 py-2 w-full" defaultValue={data.country} {...register("country")}>
          <option value="US">United States</option>
          <option value="CA">Canada</option>
        </select>
      </label>
      <label>State (abbr)
        <input className="border rounded px-3 py-2 w-full" defaultValue={data.state} {...register("state")} />
      </label>
      <div className="flex gap-2">
        <button className="px-4 py-2 border rounded">Save</button>
        <button type="button" onClick={()=>reset(data)} className="px-4 py-2 border rounded">Reset</button>
      </div>
    </form>
  );
}
