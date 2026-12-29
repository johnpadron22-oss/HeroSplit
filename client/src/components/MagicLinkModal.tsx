import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Mail } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { AppleSignInButton } from "@/components/AppleSignInButton";

export function MagicLinkModal({ onClose, redirectPath }: { onClose: () => void; redirectPath?: string }) {
  const { sendMagicLink, signInWithGoogle, signInWithApple } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");
    const result = await sendMagicLink(email.trim(), redirectPath);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4" onClick={onClose}>
      <div className="relative w-full max-w-sm bg-card border border-white/10 rounded-2xl p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>

        {sent ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-4">📬</div>
            <h2 className="text-xl font-display font-black mb-2">Check your inbox</h2>
            <p className="text-sm text-muted-foreground">We sent a magic link to <span className="text-foreground font-medium">{email}</span>. Click it to sign in — no password needed.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-display font-black leading-tight">Sign in to HeroSplit</h2>
                <p className="text-xs text-muted-foreground">No password needed</p>
              </div>
            </div>
            {/* Onboarding passes redirectPath and shows its own Apple and Google buttons. */}
            {!redirectPath && (
              <AppleSignInButton
                onClick={async () => setError((await signInWithApple("/landing")).error ?? "")}
                className="h-11 rounded-xl mb-3"
              />
            )}
            {!redirectPath && (
              <Button
                type="button"
                variant="outline"
                onClick={async () => setError((await signInWithGoogle("/landing")).error ?? "")}
                className="w-full h-11 rounded-xl font-bold text-sm mb-4"
              >
                Continue with Google
              </Button>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Detail 15: email autocomplete helps password managers fill the field */}
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                autoComplete="email"
                inputMode="email"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
              />
              {error && <p className="text-xs text-red-400">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl bg-white text-black hover:bg-gray-100 font-bold text-sm">
                {loading ? "Sending…" : "Send Magic Link"}
              </Button>
            </form>
            <p className="text-xs text-muted-foreground text-center mt-4">Free to start · No credit card required</p>
          </>
        )}
      </div>
    </div>
  );
}
