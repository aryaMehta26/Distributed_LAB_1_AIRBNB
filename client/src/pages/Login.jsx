import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../app/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export default function Login(){
  const { register, handleSubmit, formState:{ errors } } = useForm({ resolver: zodResolver(schema) });
  const { login } = useAuth();
  const nav = useNavigate();

  async function onSubmit(values){
    try{
      const u = await login(values);
      toast.success(`Welcome ${u.name || ""}`);
      nav(u.role === "OWNER" ? "/owner/dashboard" : "/traveler/dashboard");
    }catch(e){ toast.error("Login failed"); }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md grid gap-3">
      <h1 className="text-xl font-semibold">Log in</h1>
      <label>Email<input className="border rounded px-3 py-2 w-full" {...register("email")} /></label>
      {errors.email && <p className="text-red-600">{errors.email.message}</p>}
      <label>Password<input type="password" className="border rounded px-3 py-2 w-full" {...register("password")} /></label>
      {errors.password && <p className="text-red-600">{errors.password.message}</p>}
      <button className="px-4 py-2 border rounded">Log in</button>
    </form>
  );
}
