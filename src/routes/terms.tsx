import { createFileRoute } from "@tanstack/react-router";

import { LegalPageLayout } from "@/components/legal-page-layout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — MedWise AI" },
      {
        name: "description",
        content:
          "The terms and conditions for using MedWise AI, including accounts, acceptable use and pricing accuracy.",
      },
      { property: "og:title", content: "Terms of Service — MedWise AI" },
      {
        property: "og:description",
        content:
          "Read the simple terms that govern your use of MedWise AI's price comparison and health tools.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPageLayout title="Terms of Service" updated="1 January 2024">
      <p className="text-muted-foreground">
        These Terms of Service ("Terms") govern your use of MedWise AI. By creating an account or using the
        app, you agree to these Terms.
      </p>

      <section>
        <h2 className="text-xl font-bold">Using the service</h2>
        <p className="mt-2 text-muted-foreground">
          MedWise AI helps you compare medicine prices, find generic alternatives, scan prescriptions and
          set reminders. You may use the service only for lawful, personal purposes and in accordance with
          these Terms.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Accounts</h2>
        <p className="mt-2 text-muted-foreground">
          You're responsible for keeping your account credentials secure and for all activity that happens
          under your account. Please let us know right away if you suspect any unauthorized use of your
          account.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Acceptable use</h2>
        <p className="mt-2 text-muted-foreground">
          Please don't misuse the service — this includes attempting to access other users' data, uploading
          harmful content, reverse-engineering the app, or using it in any way that could disrupt or harm
          MedWise AI or other users.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Pricing accuracy disclaimer</h2>
        <p className="mt-2 text-muted-foreground">
          Prices shown in MedWise AI are aggregated from third-party pharmacy platforms and may change
          without notice. We do our best to keep prices up to date, but we cannot guarantee that the prices
          displayed are always accurate or currently available. Always confirm the final price on the
          pharmacy's own checkout page before purchasing.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Limitation of liability</h2>
        <p className="mt-2 text-muted-foreground">
          MedWise AI is provided on an "as is" basis. To the fullest extent permitted by law, we are not
          liable for any losses or damages arising from your use of the service, including inaccurate
          pricing information or decisions made based on content in the app.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Changes to these terms</h2>
        <p className="mt-2 text-muted-foreground">
          We may update these Terms from time to time. If we make significant changes, we'll let you know
          through the app or by email. Continuing to use MedWise AI after changes take effect means you
          accept the updated Terms.
        </p>
      </section>
    </LegalPageLayout>
  );
}
