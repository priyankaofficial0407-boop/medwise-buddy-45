import { Link } from "@tanstack/react-router";
import { ShieldPlus } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-brand-gradient text-primary-foreground">
              <ShieldPlus className="size-4" />
            </span>
            <span className="text-base font-extrabold tracking-tight">MedWise AI</span>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-primary">
              Terms of Service
            </Link>
            <Link to="/disclaimer" className="hover:text-primary">
              Medical Disclaimer
            </Link>
          </nav>
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          MedWise AI provides price and product information only and is not a substitute for
          professional medical advice.
        </p>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} MedWise AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
