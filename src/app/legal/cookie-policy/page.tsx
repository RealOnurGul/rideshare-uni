import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" updated="December 23, 2026">
      <LegalSection title="Only what sign-in needs">
        <p>StudentRide uses a few cookies, all of them to sign you in and keep it secure:</p>
        <ul>
          <li><strong>Session:</strong> remembers that you&apos;re signed in, for up to 30 days or until you sign out.</li>
          <li><strong>Security:</strong> protects the sign-in form from other sites, until you close your browser.</li>
          <li><strong>Return page and Google check:</strong> bring you back to the right page after Google, and confirm the answer really came from Google.</li>
        </ul>
        <p>These are required for the site to work, so there is no cookie banner.</p>
      </LegalSection>

      <LegalSection title="No tracking or ads">
        <p>
          There are no advertising or tracking cookies. Page views are counted without cookies. You can clear or block
          cookies in your browser, but signing in and the demo won&apos;t work without them.
        </p>
        <p>
          More about your data is in the <Link href="/legal/privacy-policy">Privacy Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
