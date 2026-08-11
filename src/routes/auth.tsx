import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  ShieldPlus,
  Lock,
  Sparkles,
  PiggyBank,
  ScanLine,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth";
import { notify, notifyError } from "@/lib/notify";
import { EMAIL_ERROR, isValidEmail, isValidPassword, passwordStrength } from "@/lib/validation";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login or Sign Up — MedWise AI" },
      {
        name: "description",
        content:
          "Sign in to MedWise AI to compare medicine prices, track savings and manage dose reminders.",
      },
      { property: "og:title", content: "Login or Sign Up — MedWise AI" },
      {
        property: "og:description",
        content: "Access your medicine savings dashboard, reminders and AI health assistant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const PERKS = [
  { icon: PiggyBank, text: "Average member saves ₹1,180 every month" },
  { icon: ScanLine, text: "Prescription OCR with 96% average accuracy" },
  { icon: Sparkles, text: "AI-matched generics with identical salt composition" },
];

const STRENGTH_META = {
  weak: { label: "Weak", width: "w-1/3", tone: "bg-destructive", text: "text-destructive" },
  medium: { label: "Medium", width: "w-2/3", tone: "bg-warning", text: "text-warning" },
  strong: { label: "Strong", width: "w-full", tone: "bg-success", text: "text-success" },
} as const;

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
      <AlertCircle className="size-3.5 shrink-0" /> {children}
    </p>
  );
}

function AuthPage() {
  const { signIn, signUp, signInWithGoogle, resetPassword, user, ready } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginEmailTouched, setLoginEmailTouched] = useState(false);

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupEmailTouched, setSignupEmailTouched] = useState(false);
  const [signupPasswordTouched, setSignupPasswordTouched] = useState(false);
  const [duplicateEmail, setDuplicateEmail] = useState(false);

  const loginEmailValid = isValidEmail(loginEmail);
  const signupEmailValid = isValidEmail(signupEmail);
  const signupPasswordValid = isValidPassword(signupPassword);
  const strength = STRENGTH_META[passwordStrength(signupPassword)];
  const signupReady = signupEmailValid && signupPasswordValid && signupName.trim().length > 0;

  useEffect(() => {
    if (ready && user) navigate({ to: "/dashboard" });
  }, [ready, user, navigate]);

  const submit = (mode: "login" | "signup") => async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      setLoginEmailTouched(true);
      if (!loginEmailValid) return;
    } else {
      setSignupEmailTouched(true);
      setSignupPasswordTouched(true);
      if (!signupReady) return;
      setDuplicateEmail(false);
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await signIn(loginEmail.trim(), loginPassword);
        notify.success("Welcome back to MedWise AI");
        navigate({ to: "/dashboard" });
      } else {
        const { needsConfirmation } = await signUp(
          signupEmail.trim(),
          signupPassword,
          signupName.trim(),
        );
        if (needsConfirmation) {
          notify.info("Check your email to confirm your account.");
        } else {
          notify.success("Account created — welcome aboard!");
          navigate({ to: "/dashboard" });
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message.toLowerCase() : "";
      if (mode === "signup" && /already|registered|exists/.test(message)) {
        setDuplicateEmail(true);
        return;
      }
      if (mode === "login" && /invalid login/.test(message)) {
        notify.error("Incorrect email or password.");
        return;
      }
      notifyError(err, "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      const message = err instanceof Error ? err.message.toLowerCase() : "";
      if (/different credential|already|identity/.test(message)) {
        notify.error(
          "This email is already registered with a password. Log in with your password, then link Google from Settings.",
        );
        return;
      }
      notifyError(err, "Google sign-in failed. Please try again.");
    }
  };

  const handleForgotPassword = async () => {
    setLoginEmailTouched(true);
    if (!loginEmailValid) {
      notify.error(EMAIL_ERROR);
      return;
    }
    try {
      await resetPassword(loginEmail.trim());
      notify.success("Password reset link sent to your email.");
    } catch (err) {
      notifyError(err, "Could not send reset link. Please try again.");
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Branded panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-gradient p-12 text-primary-foreground lg:flex">
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-primary-foreground/10 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-primary-foreground/15">
            <ShieldPlus className="size-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">MedWise AI</span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Every prescription has a cheaper, equally safe version.
          </h2>
          <p className="mt-4 text-primary-foreground/80">
            MedWise AI finds it for you — across 5,000+ pharmacies, in seconds.
          </p>
          <ul className="mt-8 space-y-4">
            {PERKS.map((p) => (
              <li key={p.text} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-foreground/15">
                  <p.icon className="size-4" />
                </span>
                <span className="pt-2 text-sm text-primary-foreground/90">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/70">
          Trusted by 2 lakh+ families across India.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center justify-center gap-2 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-gradient text-primary-foreground">
              <ShieldPlus className="size-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">MedWise AI</span>
          </Link>

          <div className="card-surface p-6 sm:p-8">
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2 rounded-xl">
                <TabsTrigger value="login" className="rounded-lg">
                  Login
                </TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg">
                  Signup
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-6">
                <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sign in to continue saving on medicines.
                </p>

                <form className="mt-6 space-y-4" onSubmit={submit("login")}>
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="login-password">Password</Label>
                      <button
                        type="button"
                        className="text-xs font-medium text-primary hover:underline"
                        onClick={handleForgotPassword}
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="h-11 rounded-xl pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full rounded-xl bg-brand-gradient"
                  >
                    {loading ? "Signing in…" : "Login"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-6">
                <h1 className="text-2xl font-extrabold tracking-tight">Create your account</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start comparing prices in under a minute.
                </p>

                <form className="mt-6 space-y-4" onSubmit={submit("signup")}>
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full name</Label>
                    <Input
                      id="signup-name"
                      required
                      placeholder="Ananya Sharma"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        placeholder="At least 8 characters"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        className="h-11 rounded-xl pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full rounded-xl bg-brand-gradient"
                  >
                    {loading ? "Creating account…" : "Create account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="my-6 flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                or continue with
              </span>
              <Separator className="flex-1" />
            </div>

            <div className="grid gap-3">
              <Button variant="outline" className="h-11 rounded-xl" onClick={handleGoogle}>
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5a4.7 4.7 0 0 1-2 3.1l3.2 2.5c1.9-1.7 3-4.3 3-7.3 0-.7-.1-1.4-.2-2z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.5c-.9.6-2 1-3.5 1-2.7 0-5-1.8-5.8-4.3l-3.3 2.6A10 10 0 0 0 12 22z"
                  />
                  <path fill="#FBBC05" d="M6.2 13.8a6 6 0 0 1 0-3.7L2.9 7.5a10 10 0 0 0 0 9z" />
                  <path
                    fill="#4285F4"
                    d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 2.9 7.5l3.3 2.6C7 7.7 9.3 5.9 12 5.9z"
                  />
                </svg>
                Google
              </Button>
            </div>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" /> Your data is encrypted end-to-end.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
