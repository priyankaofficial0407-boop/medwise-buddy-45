import { createFileRoute } from "@tanstack/react-router";
import { Stethoscope } from "lucide-react";

import { LegalPageLayout } from "@/components/legal-page-layout";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: [
      { title: "Medical Disclaimer — MedWise AI" },
      {
        name: "description",
        content:
          "MedWise AI provides price and product information only and is not a substitute for professional medical advice.",
      },
      { property: "og:title", content: "Medical Disclaimer — MedWise AI" },
      {
        property: "og:description",
        content:
          "Important information about the limits of MedWise AI's price comparison and AI assistant features.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DisclaimerPage,
});

function DisclaimerPage() {
  return (
    <LegalPageLayout title="Medical Disclaimer" updated="1 January 2024">
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
        <Stethoscope className="mt-0.5 size-6 shrink-0 text-primary" />
        <p className="text-base font-semibold leading-relaxed">
          MedWise AI provides price and product information only and is not a substitute for
          professional medical advice. Always consult a doctor or pharmacist before making health
          decisions.
        </p>
      </div>

      <section>
        <h2 className="text-xl font-bold">No medical advice</h2>
        <p className="mt-2 text-muted-foreground">
          Content in MedWise AI, including information surfaced by the AI assistant, is intended for
          general informational purposes only. It is not intended to diagnose, treat, cure or
          prevent any disease or health condition.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Generic alternatives</h2>
        <p className="mt-2 text-muted-foreground">
          Generic alternatives are matched based on salt composition and strength. Even when a match
          is shown, individual suitability can vary — please confirm any switch with your doctor or
          pharmacist before making a change.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">In an emergency</h2>
        <p className="mt-2 text-muted-foreground">
          If you're experiencing a medical emergency, contact your local emergency services or visit
          the nearest hospital immediately. Do not rely on MedWise AI for urgent or emergency
          medical needs.
        </p>
      </section>
    </LegalPageLayout>
  );
}
