import { createFileRoute } from "@tanstack/react-router";

import { LegalPageLayout } from "@/components/legal-page-layout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — MedWise AI" },
      {
        name: "description",
        content:
          "Learn what information MedWise AI collects, how we use it, how it's stored, and your rights as a user.",
      },
      { property: "og:title", content: "Privacy Policy — MedWise AI" },
      {
        property: "og:description",
        content:
          "A plain-language explanation of how MedWise AI collects, uses and protects your information.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPageLayout title="Privacy Policy" updated="1 January 2024">
      <p className="text-muted-foreground">
        This Privacy Policy explains, in plain language, what information MedWise AI collects when
        you use our app and website, how we use it, and what choices you have.
      </p>

      <section>
        <h2 className="text-xl font-bold">What we collect</h2>
        <p className="mt-2 text-muted-foreground">
          We collect information you give us directly, such as your name, email address, and any
          medicines, prescriptions or searches you add to the app. We also collect basic usage
          information, like which pages you visit and which features you use, to help us understand
          how the app is being used.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">How we use it</h2>
        <p className="mt-2 text-muted-foreground">
          We use your information to run the core features of MedWise AI — comparing prices,
          suggesting generic alternatives, reading prescriptions you upload, sending reminders you
          set up, and answering your questions through the AI assistant. We may also use it to
          improve our features and communicate important updates about your account.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Storage & security</h2>
        <p className="mt-2 text-muted-foreground">
          Your data is stored on servers operated by our infrastructure providers. We take
          reasonable steps to protect your information, but no method of storage or transmission
          over the internet is completely secure, and we cannot guarantee absolute security.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Your rights</h2>
        <p className="mt-2 text-muted-foreground">
          You can view, update or delete most of your information directly from Settings within the
          app, including deleting saved prescriptions. You can also request that we delete your
          account and associated data by contacting us using the details below.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Contact us</h2>
        <p className="mt-2 text-muted-foreground">
          If you have questions about this Privacy Policy or how your information is handled, reach
          out to us at{" "}
          <a href="mailto:support@medwise.ai" className="text-primary hover:underline">
            support@medwise.ai
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
