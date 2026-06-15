import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import api from "../lib/api";
import { ArrowLeft } from "@phosphor-icons/react";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/forgot", { email });
      setSent(true); toast.success("If the account exists, a reset link has been sent.");
    } catch { toast.error("Could not process request."); }
  };
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border h-16 flex items-center px-6 md:px-12">
        <Link to="/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} /> back to sign in
        </Link>
      </header>
      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="overline mb-3">Recovery</div>
          <h1 className="font-serif text-3xl mb-8">Forgot password.</h1>
          {sent ? (
            <p className="text-sm text-muted-foreground">Check your inbox. (Demo mode — no email actually sent.)</p>
          ) : (
            <>
              <label className="block text-sm mb-2">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} data-testid="forgot-email"
                className="w-full px-4 py-3 bg-card border border-border focus:border-primary outline-none text-sm" />
              <button data-testid="forgot-submit"
                className="mt-6 w-full bg-primary text-primary-foreground py-3 hover:bg-primary/90 transition">Send reset link</button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
