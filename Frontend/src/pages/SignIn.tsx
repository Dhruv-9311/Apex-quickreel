import { Link, useNavigate, useLocation } from "react-router-dom";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HeroBackground } from "@/components/HeroBackground";
import { apiClient } from "@/lib/api";
import { login } from "@/lib/auth";
import toast from "react-hot-toast";

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const from = location.state?.from?.pathname || "/";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await apiClient.post("/api/auth/signin", { email, password });
      const { token, user } = res.data;
      if (token && user) {
        login(token, user);
        toast.success("Signed in successfully");
        // Redirect back to the original page or home
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      const message = err?.response?.data?.error || err.message || "Failed to sign in";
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
              WELCOME BACK
            </p>
            <h1 className="text-3xl font-bold">Sign in to Apex</h1>
            <p className="text-sm text-white/70">
              Continue where you left off and track your renders in real time.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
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
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-white/80" htmlFor="password">
                  Password
                </label>
                <button
                  type="button"
                  className="text-xs text-[#ffeda5] hover:text-[#ffe17f]"
                >
                  Forgot?
                </button>
              </div>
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
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="text-center text-xs text-white/60">
            No account yet?{" "}
            <Link to="/signup" className="text-[#ffeda5] hover:text-[#ffe17f] font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </HeroBackground>
  );
}


