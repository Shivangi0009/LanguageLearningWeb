import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft } from "@phosphor-icons/react";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { signupEmail } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters."); return; }
    setBusy(true);
    try {
      await signupEmail(name, email, password);
      toast.success("Account created. Welcome.");
      navigate("/choose-language");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Signup failed");
    } finally { setBusy(false); }
  };

  const googleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border h-16 flex items-center px-6 md:px-12">
        <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} /> back
        </Link>
        <div className="ml-auto font-serif text-xl">Lingua<span className="text-primary">/</span>Swiss</div>
      </header>
      <div className="flex-1 grid md:grid-cols-2">
        <div className="hidden md:flex border-r border-border p-12 flex-col justify-between bg-muted/30">
          <div className="overline">Begin</div>
          <div>
            <h1 className="font-serif text-5xl tracking-tight">A new <em className="italic text-primary">chapter</em>.</h1>
            <p className="text-muted-foreground mt-6 max-w-sm">Twelve seconds, no credit card.</p>
          </div>
          <div className="font-mono text-xs text-muted-foreground">v.0.1 / beta</div>
        </div>
        <div className="flex items-center justify-center p-8 md:p-16">
          <form onSubmit={submit} className="w-full max-w-sm" data-testid="signup-form">
            <div className="overline mb-3">Create account</div>
            <h2 className="font-serif text-3xl mb-10">Begin your study.</h2>

            <label className="block text-sm mb-2">Full name</label>
            <input required value={name} onChange={e => setName(e.target.value)}
              data-testid="signup-name"
              className="w-full px-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />

            <label className="block text-sm mb-2 mt-6">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              data-testid="signup-email"
              className="w-full px-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />

            <label className="block text-sm mb-2 mt-6">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              data-testid="signup-password"
              className="w-full px-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />

            <button type="submit" disabled={busy} data-testid="signup-submit"
              className="mt-8 w-full bg-primary text-primary-foreground py-3 hover:bg-primary/90 transition disabled:opacity-60">
              {busy ? "…" : "Create account"}
            </button>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-border" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <button type="button" onClick={googleLogin} data-testid="signup-google"
              className="w-full border border-border py-3 hover:bg-muted transition text-sm flex items-center justify-center gap-3">
              <svg width="16" height="16" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 5.9 29.2 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.1l6.6 4.8C14.8 15.3 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 5.9 29.2 4 24 4 16.1 4 9.3 8.4 6.3 14.1z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.4-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.2-7.9l-6.5 5C9.2 39.6 16 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.7l6.2 5.2C40.3 36.7 44 31 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>
              Sign up with Google
            </button>

            <div className="mt-8 text-sm text-muted-foreground">
              Already a member? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
