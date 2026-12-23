
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError("Email या Password गलत है। दोबारा कोशिश करें।");
      return;
    }

    router.push("/admin/dashboard");
  }

  return (
    <main style={{
      maxWidth: 420,
      margin: "60px auto",
      padding: 24,
      fontFamily: "Arial, sans-serif"
    }}>
      <h1>DBL Admin Login</h1>
      <p>अपने Admin Account से Login करें।</p>

      <form onSubmit={handleLogin}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{display:"block", width:"100%", padding:12, margin:"8px 0 18px"}}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{display:"block", width:"100%", padding:12, margin:"8px 0 18px"}}
        />

        {error && <p style={{color:"red"}}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{width:"100%", padding:14, background:"#111827", color:"white", border:0}}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </main>
  );
}
