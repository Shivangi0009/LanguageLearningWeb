import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import api from "../lib/api";
import { ArrowLeft, CheckCircle } from "@phosphor-icons/react";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters."); return; }
    if (password !== confirm) { toast.error("Passwords do not match."); return; }
    setBusy(true);
    try {
      await api.post("/auth/reset", { token, new_password: password });
      setDone(true);
      toast.success("Password updated. Please sign in.");
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Reset failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border h-16 flex items-center px-6 md:px-12">
        <Link to="/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} /> sign in
        </Link>
        <div className="ml-auto font-serif text-xl">Lingua<span className="text-primary">/</span>Swiss</div>
      </header>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="overline mb-3">Set a new password</div>
          <h1 className="font-serif text-3xl mb-8">Choose your new password.</h1>

          {!token ? (
            <div className="border border-border bg-card p-6">
              <p className="text-sm text-muted-foreground">This link is missing or invalid. Request a new one from <Link to="/forgot" className="text-primary hover:underline">Forgot password</Link>.</p>
            </div>
          ) : done ? (
            <div className="border border-border bg-card p-6">
              <CheckCircle size={28} weight="duotone" className="text-primary" />
              <h2 className="font-serif text-2xl mt-4">Password updated.</h2>
              <p className="text-sm text-muted-foreground mt-3">Redirecting you to sign in…</p>
            </div>
          ) : (
            <form onSubmit={submit} data-testid="reset-form">
              <label className="block text-sm mb-2">New password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                data-testid="reset-password"
                className="w-full px-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />
              <label className="block text-sm mb-2 mt-6">Confirm password</label>
              <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)}
                data-testid="reset-confirm"
                className="w-full px-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />
              <button disabled={busy} data-testid="reset-submit"
                className="mt-6 w-full bg-primary text-primary-foreground py-3 hover:bg-primary/90 transition disabled:opacity-60">
                {busy ? "Updating…" : "Update password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
