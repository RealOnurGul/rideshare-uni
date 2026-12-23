import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 23, 2026">
      <LegalSection title="The short version">
        <p>
          StudentRide is a personal demo project by Onur Gul. You can look around without an account. If you sign in
          with Google, we keep what the site needs to work, we don&apos;t sell it or use it for ads, and you can delete
          it all yourself at any time.
        </p>
      </LegalSection>

      <LegalSection title="What we keep">
        <ul>
          <li><strong>Trying the demo:</strong> nothing about you. Everyone shares one made-up account that can&apos;t be changed.</li>
          <li><strong>Signing in with Google:</strong> your name, email address, profile picture and the sign-in details Google sends us. We never see your Google password.</li>
          <li><strong>Your university:</strong> its name, worked out from the email you type. The email itself isn&apos;t saved.</li>
          <li><strong>What you add:</strong> cars, rides, bookings, messages and reviews.</li>
          <li><strong>Visits:</strong> anonymous page counts, without cookies.</li>
        </ul>
        <p>
          We use your account details to run the features you ask for, and page counts because it&apos;s useful to know
          if anyone visits.
        </p>
      </LegalSection>

      <LegalSection title="Who can see it">
        <ul>
          <li>People signed in with Google can see your name, picture, university, reviews and the rides you offer, with only the approximate area.</li>
          <li>Exact meeting points and your licence plate are only shown to passengers you accept.</li>
          <li>Demo visitors never see real people.</li>
          <li>Your email address isn&apos;t shown to other users.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Services we use">
        <ul>
          <li><strong>Vercel</strong> hosts the site and counts page views.</li>
          <li><strong>Neon</strong> stores the database, in the United States.</li>
          <li><strong>Google</strong> handles sign-in.</li>
          <li><strong>OpenStreetMap and OSRM</strong> provide maps, place search and routes. When you open a map, your browser contacts them directly, so they see your IP address and the places you look up.</li>
        </ul>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          Until you delete your account. After that, database backups can hold a copy for a few hours before it is gone
          for good.
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <p>
          Delete your account from the bottom of your <Link href="/profile">profile</Link>. It takes effect right away
          and removes your rides, cars, bookings, messages and reviews. You can also ask for a copy of your data, ask us
          to correct it, or object to how it&apos;s used. If you think we got it wrong, you can complain to your local
          privacy authority.
        </p>
        <p>
          To reach us, open an issue on{" "}
          <a href="https://github.com/RealOnurGul/rideshare-uni/issues">GitHub</a>. Issues are public, so please
          don&apos;t put personal details in them.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          Only the ones needed to sign you in. See the <Link href="/legal/cookie-policy">Cookie Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
