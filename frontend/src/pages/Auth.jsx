import { useState } from "react";
import {
  BookOpen,
  User,
  Lock,
  Mail,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";

export default function Auth({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (register) {
        await api.post("/auth/register/", {
          username,
          email,
          password,
        });
      }

      const response = await api.post("/auth/login/", {
        username,
        password,
      });

      sessionStorage.setItem(
        "access",
        response.data.access
      );

      sessionStorage.setItem("username", username);

      onLogin();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
          (data
            ? Object.values(data).flat().join(" ")
            : "Unable to connect to the server.")
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full bg-slate-950 border border-slate-700 " +
    "rounded-xl py-3 pl-11 pr-4 outline-none " +
    "focus:border-indigo-500 transition";

  return (
    <div className="min-h-screen flex items-center
      justify-center p-5 bg-slate-950">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16
            bg-indigo-600 rounded-2xl flex
            items-center justify-center mb-4">

            <BookOpen size={32} />
          </div>

          <h1 className="text-4xl font-bold">
            Study<span className="text-indigo-400">AI</span>
          </h1>

          <p className="text-slate-400 mt-2">
            Your intelligent study companion
          </p>
        </div>

        <div className="bg-slate-900 border
          border-slate-800 rounded-2xl p-7 shadow-xl">

          <h2 className="text-2xl font-semibold mb-2">
            {register ? "Create account" : "Welcome back"}
          </h2>

          <p className="text-sm text-slate-400 mb-6">
            {register
              ? "Start learning smarter with AI."
              : "Sign in to access your study notes."}
          </p>

          <form onSubmit={handleSubmit}
            className="space-y-4">

            <div className="relative">
              <User className="absolute left-4 top-3.5
                text-slate-500" size={18} />

              <input
                className={inputStyle}
                placeholder="Username"
                aria-label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            {register && (
              <div className="relative">
                <Mail className="absolute left-4 top-3.5
                  text-slate-500" size={18} />

                <input
                  type="email"
                  className={inputStyle}
                  placeholder="Email address"
                  aria-label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-4 top-3.5
                text-slate-500" size={18} />

              <input
                type="password"
                className={inputStyle}
                placeholder="Password"
                aria-label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm
                bg-red-500/10 rounded-lg p-3">
                {error}
              </p>
            )}

            <button
              disabled={loading}
              className="w-full bg-indigo-600
                hover:bg-indigo-500 rounded-xl py-3
                font-semibold flex items-center
                justify-center gap-2"
            >
              {loading && (
                <LoaderCircle
                  className="animate-spin"
                  size={18}
                />
              )}

              {register ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="text-center text-sm
            text-slate-400 mt-6">

            {register
              ? "Already have an account? "
              : "Don't have an account? "}

            <button
              type="button"
              disabled={loading}
              className="text-indigo-400 font-medium"
              onClick={() => {
                setRegister(!register);
                setError("");
              }}
            >
              {register ? "Sign in" : "Register"}
            </button>
          </p>
        </div>

        <p className="flex items-center justify-center
          gap-2 text-xs text-slate-500 mt-6">

          <Sparkles size={14} />
          Powered by Gemini AI and RAG
        </p>
      </div>
    </div>
  );
}