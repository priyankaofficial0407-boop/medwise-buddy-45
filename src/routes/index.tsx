import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldPlus,
  Search,
  Scale,
  Pill,
  ScanLine,
  Bot,
  MapPin,
  BellRing,
  Sparkles,
  ShieldCheck,
  PiggyBank,
  Stethoscope,
  ArrowRight,
  Star,
  Twitter,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  Menu,
} from "lucide-react";

import heroArt from "@/assets/hero-medwise.png";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { TESTIMONIALS } from "@/lib/mock-data";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MedWise AI — Smarter Medicine, Better Health" },
      {
        name: "description",
        content:
          "Compare medicine prices across Apollo, NetMeds, PharmEasy and 1mg, find generic alternatives and save up to 70% on every prescription.",
      },
      { property: "og:title", content: "MedWise AI — Smarter Medicine, Better Health" },
      {
        property: "og:description",
        content:
          "AI-powered medicine price intelligence: compare pharmacies, discover generics, scan prescriptions and set dose reminders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const NAV = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const STATS = [
  { value: "10K+", label: "Medicines" },
  { value: "5K+", label: "Pharmacies" },
  { value: "2M+", label: "Price Comparisons" },
  { value: "₹50Cr+", label: "User Savings" },
];

const FEATURES = [
  {
    icon: Scale,
    title: "Price Comparison",
    desc: "Live prices from Apollo, NetMeds, PharmEasy and 1mg in one view.",
  },
  {
    icon: Pill,
    title: "Generic Alternatives",
    desc: "Same salt composition, up to 70% cheaper — matched by AI.",
  },
  {
    icon: ScanLine,
    title: "Prescription Scanner",
    desc: "Upload a prescription and we extract every medicine and dose.",
  },
  {
    icon: Bot,
    title: "AI Health Assistant",
    desc: "Ask about interactions, side effects and safe dosage anytime.",
  },
  {
    icon: MapPin,
    title: "Nearby Pharmacies",
    desc: "Find stocked pharmacies around you with hours and ratings.",
  },
  {
    icon: BellRing,
    title: "Medicine Reminder",
    desc: "Dose and price-drop alerts so you never miss either.",
  },
];

const STEPS = [
  { title: "Search Medicine", desc: "Type a brand or salt name and get instant matches." },
  { title: "Compare Prices", desc: "See real-time pricing and delivery across pharmacies." },
  { title: "Find Alternatives", desc: "Switch to a verified generic with identical composition." },
  { title: "Save & Stay Healthy", desc: "Buy smarter, set reminders and track your savings." },
];

const TRUST = [
  { icon: ShieldCheck, label: "100% Safe & Secure" },
  { icon: Sparkles, label: "AI-Powered" },
  { icon: PiggyBank, label: "Save Money" },
  { icon: Stethoscope, label: "Trusted by Experts" },
];

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    features: [
      "Unlimited price comparisons",
      "Generic alternatives",
      "5 prescription scans / month",
    ],
    cta: "Start Free",
    highlight: false,
  },
  {
    name: "Premium",
    price: "₹149",
    period: "per month",
    features: [
      "Everything in Free",
      "Unlimited scans & AI assistant",
      "Price-drop alerts",
      "Family reminder profiles",
    ],
    cta: "Go Premium",
    highlight: true,
  },
  {
    name: "Family",
    price: "₹299",
    period: "per month",
    features: [
      "Everything in Premium",
      "Up to 6 members",
      "Shared medicine cabinet",
      "Priority support",
    ],
    cta: "Choose Family",
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Where do the prices come from?",
    a: "We aggregate publicly listed prices from partner pharmacy platforms and refresh them multiple times a day. Final checkout price is always confirmed on the pharmacy site.",
  },
  {
    q: "Are generic medicines safe?",
    a: "Generics approved by CDSCO contain the same active salt composition and strength as the branded version. We only surface matches above a 90% composition match score.",
  },
  {
    q: "Is my prescription data private?",
    a: "Prescriptions are encrypted in transit and at rest, used only to extract medicine names, and can be deleted permanently from Settings at any time.",
  },
  {
    q: "Does MedWise AI replace a doctor?",
    a: "No. The AI assistant provides general medicine information only and is not a substitute for professional medical advice, diagnosis or treatment.",
  },
];

const CHIPS = ["Dolo 650", "Crocin", "Augmentin 625", "Azithral 500"];

function Landing() {
  const [query, setQuery] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-gradient text-primary-foreground">
              <ShieldPlus className="size-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">MedWise AI</span>
          </Link>

          <nav className="ml-6 hidden items-center gap-6 lg:flex">
            {NAV.map((n) => (
              <a
                key={n.label}
                href={n.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" className="hidden rounded-xl sm:inline-flex">
              <Link to="/auth">Login</Link>
            </Button>
            <Button asChild className="rounded-xl bg-brand-gradient shadow-soft">
              <Link to="/auth">Get Started</Link>
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                  className="rounded-xl lg:hidden"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <nav className="mt-10 grid gap-1 px-4">
                  {NAV.map((n) => (
                    <a
                      key={n.label}
                      href={n.href}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-accent"
                    >
                      {n.label}
                    </a>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="bg-soft-gradient">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="min-w-0">
            <Badge className="rounded-full border-transparent bg-card text-primary shadow-soft">
              <Sparkles className="mr-1.5 size-3.5" /> AI-Powered Healthcare Assistant
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Smarter Medicine,
              <br />
              <span className="bg-brand-gradient bg-clip-text text-transparent">Better Health</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Compare real-time medicine prices across pharmacies, discover generic alternatives
              with the same salt composition, scan prescriptions instantly and never miss a dose.
            </p>

            <form
              className="mt-7 flex flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-lift sm:flex-row"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search for a medicine"
                  placeholder="Search e.g. Dolo 650, Paracetamol 650mg…"
                  className="h-12 border-0 pl-9 shadow-none focus-visible:ring-0"
                />
              </div>
              <Button asChild className="h-12 rounded-xl bg-brand-gradient px-6">
                <Link to="/auth">
                  Compare Prices <ArrowRight className="size-4" />
                </Link>
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Popular
              </span>
              {CHIPS.map((c) => (
                <button
                  key={c}
                  onClick={() => setQuery(c)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-8 rounded-full bg-primary/10 blur-3xl" />
            <img
              src={heroArt}
              alt="MedWise AI app comparing medicine prices across pharmacies"
              loading="eager"
              decoding="async"
              width={1104}
              height={1104}
              className="relative mx-auto w-full max-w-md drop-shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                {s.value}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Why Choose MedWise AI
          </h2>
          <p className="mt-3 text-muted-foreground">
            Everything you need to buy medicines confidently — priced, verified and reminded.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="card-surface group p-6 transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-brand-gradient group-hover:text-primary-foreground">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How It Works</h2>
            <p className="mt-3 text-muted-foreground">Four steps from prescription to savings.</p>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="relative rounded-2xl border border-border bg-background p-6"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-brand-gradient text-sm font-extrabold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Loved by savers across India
          </h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card-surface flex h-full flex-col p-6">
              <div className="flex gap-0.5 text-warning">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-5 flex min-w-0 items-center gap-3">
                <Avatar className="size-10 shrink-0">
                  <AvatarFallback className="bg-accent text-xs font-bold text-primary">
                    {t.initials}
                  </AvatarFallback>
                </Avatar>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5">
                    <Badge variant="secondary" className="rounded-full px-2 py-0 text-[10px]">
                      Verified User
                    </Badge>
                    <span className="truncate text-[11px] text-muted-foreground">{t.city}</span>
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Simple pricing</h2>
            <p className="mt-3 text-muted-foreground">
              Start free. Upgrade when the savings add up.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PLANS.map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl border p-6 ${
                  p.highlight
                    ? "border-primary bg-background shadow-lift"
                    : "border-border bg-background shadow-soft"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">{p.name}</h3>
                  {p.highlight && (
                    <Badge className="rounded-full bg-success text-success-foreground">
                      Most popular
                    </Badge>
                  )}
                </div>
                <p className="mt-4">
                  <span className="text-3xl font-extrabold tracking-tight">{p.price}</span>{" "}
                  <span className="text-sm text-muted-foreground">{p.period}</span>
                </p>
                <ul className="mt-5 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" /> {f}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className={`mt-6 w-full rounded-xl ${p.highlight ? "bg-brand-gradient" : ""}`}
                  variant={p.highlight ? "default" : "outline"}
                >
                  <Link to="/auth">{p.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 lg:py-24">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-border">
              <AccordionTrigger className="text-left text-base font-semibold">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Trust bar */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.label} className="flex min-w-0 items-center justify-center gap-2.5">
              <t.icon className="size-5 shrink-0 text-primary" />
              <span className="truncate text-sm font-semibold">{t.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-brand-gradient text-primary-foreground">
                <ShieldPlus className="size-5" />
              </span>
              <span className="text-lg font-extrabold tracking-tight">MedWise AI</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Medicine price intelligence that helps Indian families spend less and stay healthier.
            </p>
            <div className="mt-4 flex gap-2">
              {[Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#home"
                  className="grid size-9 place-items-center rounded-xl border border-border transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold">Product</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {NAV.slice(1).map((n) => (
                <li key={n.label}>
                  <a href={n.href} className="hover:text-primary">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#home" className="hover:text-primary">
                  About
                </a>
              </li>
              <li>
                <a href="#home" className="hover:text-primary">
                  Careers
                </a>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-primary">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-primary">
                  Medical Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Mail className="size-4" /> support@medwise.ai
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4" /> +91 80 4718 2200
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4" /> Bengaluru, India
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} MedWise AI. Information provided is not a substitute for
          professional medical advice.
        </p>
      </footer>

      <SiteFooter />
    </div>
  );
}
