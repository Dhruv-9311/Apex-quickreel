import { Link, useNavigate } from "react-router-dom";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HeroBackground } from "@/components/HeroBackground";
import { apiClient } from "@/lib/api";
import toast from "react-hot-toast";

export default function SignUp() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"creator" | "customer">("customer");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || !email || !password) return;
    setLoading(true);
    try {
      const res = await apiClient.post("/api/auth/signup", { name, email, password, role });
      const token = res.data?.token;
      if (token) {
        localStorage.setItem("apex_token", token);
        if (res.data?.user) {
          localStorage.setItem("apex_user", JSON.stringify(res.data.user));
        }
      }
      toast.success("Account created");
      navigate("/editor");
    } catch (err: any) {
      const message = err?.response?.data?.error || err.message || "Failed to create account";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <HeroBackground>
      <div className="container mx-auto px-4 py-16 text-white">
        <div className="mx-auto max-w-md space-y-8 rounded-3xl border border-white/10 bg-[#0b0c0e]/70 p-8 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              START IN MINUTES
            </p>
            <h1 className="text-3xl font-bold">Create your Apex account</h1>
            <p className="text-sm text-white/70">
              Save templates, keep an eye on status, and sync renders across devices.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-white/80">Account type</p>
            <div className="flex gap-3 text-xs">
              <button
                type="button"
                onClick={() => setRole("customer")}
                className={`flex-1 rounded-full border px-3 py-2 ${
                  role === "customer"
                    ? "border-[#ffeda5] bg-[#ffeda5]/10 text-[#ffeda5]"
                    : "border-white/20 text-white/70 hover:border-[#ffeda5]/40"
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("creator")}
                className={`flex-1 rounded-full border px-3 py-2 ${
                  role === "creator"
                    ? "border-[#ffeda5] bg-[#ffeda5]/10 text-[#ffeda5]"
                    : "border-white/20 text-white/70 hover:border-[#ffeda5]/40"
                }`}
              >
                Template creator
              </button>
            </div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80" htmlFor="name">
                Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Alex Rivera"
                className="bg-black/30 border-white/20 text-white placeholder:text-white/40"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="bg-black/30 border-white/20 text-white placeholder:text-white/40"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="bg-black/30 border-white/20 text-white placeholder:text-white/40"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              className="mt-2 w-full rounded-full bg-[#ffeda5] text-slate-900 font-semibold hover:bg-[#ffe17f]"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create account"}
            </Button>
          </form>

          <p className="text-center text-xs text-white/60">
            Already have an account?{" "}
            <Link to="/signin" className="text-[#ffeda5] hover:text-[#ffe17f] font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </HeroBackground>
  );
}


