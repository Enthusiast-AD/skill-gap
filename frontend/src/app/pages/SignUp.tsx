import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Checkbox } from "../components/ui/checkbox";
import { registerUser } from "../services/api";

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState<boolean | "indeterminate">(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get("next");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please provide both email and password.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the Terms of Service.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await registerUser(email, password);
      navigate(nextParam ? `/signin?next=${encodeURIComponent(nextParam)}` : "/signin");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Registration failed. Check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center site-warm-canvas px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex w-full max-w-4xl overflow-hidden rounded-2xl border border-[#e7e2dc] bg-white shadow-xl">
        {/* Left Side: Obsidian + Burnt Orange Branding */}
        <div
          className="hidden w-1/2 flex-col justify-between p-10 lg:flex text-white"
          style={{
            backgroundColor: "#09090b",
            backgroundImage:
              "radial-gradient(120% 90% at 50% 100%, rgba(234,88,12,0.45) 0%, rgba(124,40,8,0.2) 45%, rgba(9,9,11,1) 85%)",
          }}
        >
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="font-heading font-bold text-lg tracking-tight flex items-center gap-1.5 text-white">
                <span className="tracking-tighter">
                  P<span className="text-[#f97316]">G</span>
                </span>
                <span className="opacity-25 font-normal">/</span>
                <span>PrepGrap</span>
              </span>
            </Link>

            <div className="space-y-4 pt-8">
              <h1 className="font-heading text-3xl font-bold tracking-tight text-white leading-tight">
                Save your study plans in one place.
              </h1>
              <p className="text-sm text-white/70 leading-relaxed">
                Keep track of target roles, compare gaps across applications, and export or delete plans anytime.
              </p>

              <div className="space-y-2.5 pt-2">
                {[
                  "Resume vs. role gap breakdown",
                  "Ordered prerequisite study plans",
                  "Verified docs and video links",
                ].map((feat) => (
                  <div key={feat} className="flex items-center gap-2 text-xs font-medium text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-[#fb923c]" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs text-white/50">© 2026 PrepGrap</div>
        </div>

        {/* Right Side: Sign Up Form */}
        <div className="flex w-full flex-col justify-center p-8 sm:p-12 lg:w-1/2">
          <div className="w-full max-w-sm mx-auto space-y-7">
            <div className="space-y-1">
              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#09090b]">
                Create account
              </h2>
              <p className="text-xs text-[#57534e]">
                Save and revisit your study plans across devices
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleRegister}>
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#dc2626] text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#09090b]">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#57534e]" />
                    <Input
                      placeholder="name@example.com"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 pl-10 rounded-xl bg-[#faf8f6] border-[#e7e2dc] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#09090b]">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#57534e]" />
                    <Input
                      placeholder="Minimum 8 characters"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      className="h-11 pl-10 pr-10 rounded-xl bg-[#faf8f6] border-[#e7e2dc] text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#57534e] hover:text-[#09090b]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="terms"
                  checked={agreed === true}
                  onCheckedChange={(checked) => setAgreed(checked === true)}
                  className="rounded-md border-[#e7e2dc]"
                />
                <label htmlFor="terms" className="text-xs text-[#57534e] leading-none cursor-pointer">
                  I agree to the terms of service and privacy policy
                </label>
              </div>

              <Button
                disabled={loading}
                type="submit"
                className="w-full h-11 rounded-xl font-semibold bg-[#09090b] text-white hover:bg-[#1c1917]"
              >
                {loading ? "Creating account..." : "Create account"}
              </Button>
            </form>

            <div className="flex items-center justify-between text-xs text-[#57534e] pt-3 border-t border-[#e7e2dc]">
              <Link to="/" className="hover:text-[#09090b] flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to home
              </Link>
              <div>
                Already registered?{" "}
                <Link
                  to={nextParam ? `/signin?next=${encodeURIComponent(nextParam)}` : "/signin"}
                  className="font-semibold text-[#ea580c] hover:underline"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
