import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import api from "../lib/api";
import { ArrowLeft, EnvelopeSimple, CheckCircle } from "@phosphor-icons/react";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/auth/forgot", { email });
      setSent(true);
      toast.success("If the account exists, a reset link has been sent.");
    } catch {
      toast.error("Could not process request.");
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border h-16 flex items-center px-6 md:px-12">
        <Link to="/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} /> back to sign in
        </Link>
        <div className="ml-auto font-serif text-xl">Lingua<span className="text-primary">/</span>Swiss</div>
      </header>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="overline mb-3">Recovery</div>
          <h1 className="font-serif text-3xl mb-8">Forgot password.</h1>

          {sent ? (
            <div className="border border-border bg-card p-6" data-testid="forgot-sent">
              <CheckCircle size={28} weight="duotone" className="text-primary" />
              <h2 className="font-serif text-2xl mt-4">Check your inbox.</h2>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                If an account exists for <span className="text-foreground">{email}</span>, a reset
                link has been sent. The link expires in one hour.
              </p>
              <Link to="/login" data-testid="back-to-login"
                className="mt-6 inline-block text-sm text-primary hover:underline">Return to sign in →</Link>
            </div>
          ) : (
            <form onSubmit={submit} data-testid="forgot-form">
              <p className="text-sm text-muted-foreground mb-6">
                Enter the email tied to your account and we'll send a reset link.
              </p>
              <label className="block text-sm mb-2">Email</label>
              <div className="relative">
                <EnvelopeSimple size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  data-testid="forgot-email"
                  className="w-full pl-10 pr-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />
              </div>
              <button disabled={busy} data-testid="forgot-submit"
                className="mt-6 w-full bg-primary text-primary-foreground py-3 hover:bg-primary/90 transition disabled:opacity-60">
                {busy ? "Sending…" : "Send reset link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
