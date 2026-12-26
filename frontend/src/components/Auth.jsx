
import { useState } from "react";
import {
  Activity,
  LockKeyhole,
  Mail,
  User,
  Eye,
  EyeOff,
  Trophy,
  Radio,
  ArrowRight,
} from "lucide-react";

import {
  loginUser,
  signupUser,
} from "../services/auth.service";

function Auth({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        await signupUser({ name, email, password });
      }

      const result = await loginUser({ email, password });

      onLogin(result.user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07120d] p-3 text-white sm:p-6">

      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-7xl overflow-hidden rounded-3xl border border-white/10 bg-[#0c1912] shadow-2xl lg:grid-cols-2">

        {/* Left Stadium Section */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#16482d] via-[#10351f] to-[#071b11] p-10 lg:flex xl:p-14">

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-green-200/10" />
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-green-200/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-green-200/10" />

          {/* Branding */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-400 text-2xl font-black text-[#092014]">
              K
            </div>

            <div>
              <h1 className="text-xl font-black tracking-wider">
                KRIKBUZZ <span className="text-green-400">LIVE</span>
              </h1>
              <p className="text-[10px] tracking-[0.3em] text-green-100/50">
                CRICKET MATCH CENTRE
              </p>
            </div>
          </div>

          {/* Main Visual */}
          <div className="relative z-10 my-12">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-300/20 bg-green-300/10 px-4 py-2 text-xs font-bold tracking-widest text-green-300">
              <Radio size={15} />
              THE GAME NEVER STOPS
            </div>

            <h2 className="max-w-lg text-5xl font-black leading-tight xl:text-6xl">
              Feel Every
              <span className="block text-green-400">
                Ball.
              </span>
              Live Every
              <span className="block text-green-400">
                Moment.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-green-100/60">
              Your cricket universe starts here. Follow live action,
              make predictions and connect with cricket fans.
            </p>

            {/* Cricket Visual */}
            <div className="relative mt-10 overflow-hidden rounded-2xl border border-white/10 bg-black/20 p-5">

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-green-200/60">
                  MATCH EXPERIENCE
                </span>
                <Trophy size={20} className="text-yellow-400" />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">

                <div className="rounded-xl bg-white/5 p-3">
                  <Activity className="mb-3 text-green-400" size={20} />
                  <p className="text-sm font-bold">Live Score</p>
                  <p className="mt-1 text-xs text-green-100/40">
                    Every delivery
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 p-3">
                  <Trophy className="mb-3 text-yellow-400" size={20} />
                  <p className="text-sm font-bold">Predict</p>
                  <p className="mt-1 text-xs text-green-100/40">
                    Test your game
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 p-3">
                  <Radio className="mb-3 text-red-400" size={20} />
                  <p className="text-sm font-bold">Connect</p>
                  <p className="mt-1 text-xs text-green-100/40">
                    Fan community
                  </p>
                </div>

              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-green-100/40">
            © 2026 Krikbuzz Live. All rights reserved.
          </p>
        </section>

        {/* Right Login Section */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12">

          <div className="w-full max-w-md">

            {/* Mobile Branding */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-400 text-xl font-black text-[#092014]">
                K
              </div>

              <div>
                <h1 className="font-black tracking-wider">
                  KRIKBUZZ <span className="text-green-400">LIVE</span>
                </h1>
                <p className="text-[10px] tracking-widest text-slate-500">
                  CRICKET MATCH CENTRE
                </p>
              </div>
            </div>

            <div className="mb-8">

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-400/20 bg-green-400/10 text-green-400">
                <LockKeyhole size={25} />
              </div>

              <p className="mb-2 text-xs font-bold tracking-[0.2em] text-green-400">
                {isSignup ? "JOIN THE COMMUNITY" : "WELCOME TO KRIKBUZZ"}
              </p>

              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                {isSignup ? "Create Account" : "Welcome Back"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                {isSignup
                  ? "Create your account and experience cricket together."
                  : "Sign in to continue your cricket experience."}
              </p>

            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {isSignup && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-[#101f17] py-3.5 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-600 focus:border-green-400"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#101f17] py-3.5 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-600 focus:border-green-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#101f17] py-3.5 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-600 focus:border-green-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-green-400"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-green-400 py-4 font-bold text-[#071b11] transition hover:bg-green-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                    ? "Create Account"
                    : "Sign In"}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            {/* Switch Login / Signup */}
            <div className="mt-7 text-center text-sm text-slate-400">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setError("");
                  setPassword("");
                }}
                className="ml-2 font-bold text-green-400 transition hover:text-green-300"
              >
                {isSignup ? "Sign In" : "Create Account"}
              </button>
            </div>

            <div className="mt-10 border-t border-white/10 pt-5 text-center">
              <p className="text-xs text-slate-600">
                Powered by Krikbuzz Live · Cricket Meets Technology
              </p>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}

export default Auth;
