import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../app/auth";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["TRAVELER","OWNER"]),
});

export default function Signup(){
  const { register, handleSubmit, formState:{ errors } } = useForm({ resolver: zodResolver(schema) });
  const { signup } = useAuth();

  async function onSubmit(values){
    try{ await signup(values); toast.success("Account created. Please log in."); }
    catch(e){ toast.error("Signup failed"); }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md grid gap-3">
      <h1 className="text-xl font-semibold">Create account</h1>
      <label>Name<input className="border rounded px-3 py-2 w-full" {...register("name")} /></label>
      {errors.name && <p className="text-red-600">{errors.name.message}</p>}
      <label>Email<input className="border rounded px-3 py-2 w-full" {...register("email")} /></label>
      {errors.email && <p className="text-red-600">{errors.email.message}</p>}
      <label>Password<input type="password" className="border rounded px-3 py-2 w-full" {...register("password")} /></label>
      {errors.password && <p className="text-red-600">{errors.password.message}</p>}
      <label>Role
        <select className="border rounded px-3 py-2 w-full" {...register("role")}>
          <option value="TRAVELER">Traveler</option>
          <option value="OWNER">Owner</option>
        </select>
      </label>
      <button className="px-4 py-2 border rounded">Sign up</button>
    </form>
  );
}
