import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import ProductHero from "@/components/platform/ProductHero";
import ProductShowcase from "@/components/platform/ProductShowcase";
import StatementBanner from "@/components/platform/StatementBanner";
import VaultStage from "@/components/vaulti5/VaultStage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "vaulti5",
  path: "/platform/vaulti5/",
  title: "Vaulti5 Enterprise Password Manager",
  description:
    "Vaulti5 by Fidar encrypts every credential on your users’ devices. Shared vaults, SSO, tamper-evident audit and recovery for regulated organizations.",
});

const FEATURES = {
  eyebrow: "Key features",
  headline: "Encrypted on the device. \nGoverned in the console.",
  lead: "Everything a workforce password manager should do, built so the server never needs to see a secret.",
  items: [
    {
      num: "Encryption",
      title: "Encrypted before it leaves the device",
      body: "Every item gets its own AES-256 key, created and used on the user’s device. Our servers, our database and Fidar’s staff only ever hold ciphertext.",
    },
    {
      num: "Sharing",
      title: "Remove access. Rekey the vault.",
      body: "Removing someone from a shared vault rekeys it, so the key they kept opens nothing written afterwards. Administrators manage who has access without being able to read what’s inside.",
    },
    {
      num: "Autofill",
      title: "The real site, never the look-alike",
      body: "The browser extension fills a login only on the site it belongs to, never on a sibling domain, a punycode homograph, or a real name hidden inside another site’s address.",
    },
    {
      num: "Identity",
      title: "Your identity provider. Your directory.",
      body: "Single sign-on with Identi5, Microsoft Entra ID or Okta, and SCIM 2.0 provisioning that deactivates leavers in the directory’s next provisioning cycle, with no second step to remember.",
    },
    {
      num: "Audit",
      title: "Tamper-evident audit evidence",
      body: "A hash-chained audit log with signed checkpoints records sign-ins, admin actions and item access. Search it in the console, export it, or stream it to your SIEM by syslog, Splunk, webhook or pull API.",
    },
    {
      num: "Recovery",
      title: "Recovery without a master key",
      body: "A forgotten master password or lost devices are recovered through a quorum of custodians your organization appoints. No one, Fidar included, holds a key that opens a vault on its own.",
    },
    {
      num: "Governance",
      title: "Access reviews that remove access",
      body: "Review campaigns ask vault managers to keep or revoke each person’s access. A revoke takes effect through the rekey, and the results export as evidence an auditor can check.",
    },
    {
      num: "Cryptography",
      title: "Post-quantum hybrid key protection",
      body: "Vault keys are sealed with a hybrid of P-256 and ML-KEM-768 (FIPS 203), and trust signatures combine ECDSA P-256 with ML-DSA-65 (FIPS 204).",
    },
  ],
} as const;

const DIFFERENCE = {
  eyebrow: "The difference",
  headline: "Control of every credential. Custody of none.",
  stages: [
    {
      tag: "CUSTODY",
      title: "We cannot read your vault.",
      body: "Encryption and decryption happen only on your users’ devices. Automated tests plant canary secrets and then search API traffic, every database table and server logs to confirm none of them appears.",
    },
    {
      tag: "CRYPTO",
      title: "Post-quantum hybrid from the first key.",
      body: "Every key is sealed with hybrid post-quantum cryptography from the day an account is created, in versioned formats that let algorithms change without re-platforming. It’s the same algorithm agility as the rest of Fidar.",
    },
    {
      tag: "REGION",
      title: "Your data stays in its region.",
      body: "Each region runs as a separate stack. An organization’s ciphertext, backups and audit log never leave the region it lives in.",
    },
    {
      tag: "GOVERNANCE",
      title: "Governance beyond the vault.",
      body: "Access reviews, compliance evidence packs for your assessor, and self-service Active Directory password reset that takes the phone reset, a known social-engineering route, away from the helpdesk.",
    },
  ],
} as const;

const BEYOND = {
  eyebrow: "Beyond the password manager",
  headline: "Share the password. \nKeep the control.",
  items: [
    {
      num: "External",
      title: "Secure external sharing",
      body: "Send an item, a few fields or a short secret to an auditor or contractor through an expiring, end-to-end encrypted link, within limits your organization sets.",
    },
    {
      num: "Health",
      title: "Credential health",
      body: "Breached, weak, reused and old passwords in one view, with an organization health score. The server never learns a password or a reusable digest of one.",
    },
    {
      num: "Phishing",
      title: "Work password reuse warning",
      body: "The extension warns the moment someone types a work password on a site it isn’t saved for, and can raise an alert for the security team.",
    },
    {
      num: "Travel",
      title: "Travel mode",
      body: "Take chosen vaults off every device before a journey and restore them afterwards.",
    },
    {
      num: "Active Directory",
      title: "Self-service password reset",
      body: "Employees reset or unlock their own Windows account with their Vaulti5 unlock. The service never sees the new password or holds domain credentials.",
    },
    {
      num: "Compliance",
      title: "Evidence packs",
      body: "Dated evidence mapped to ISO/IEC 27001, SOC 2, NIST SP 800-53, PCI DSS, DORA and NIS2, which your auditor can verify offline.",
    },
  ],
} as const;

const USE_CASES = {
  eyebrow: "Built for regulated teams",
  headline: "Where a shared password carries real consequence.",
  items: [
    {
      num: "01",
      title: "Banks and payments",
      body: "Payment-system and production admin credentials live in shared vaults with named vault managers, scheduled access reviews, and audit events streamed to the security operations center.",
    },
    {
      num: "02",
      title: "Government and public sector",
      body: "In-region hosting, an English and Arabic interface with full right-to-left layout, and travel mode that takes sensitive vaults off devices before an official crosses a border.",
    },
    {
      num: "03",
      title: "IT and service desk",
      body: "Directory-driven offboarding, custodian recovery instead of helpdesk resets, and self-service Active Directory password reset that ends the over-the-phone reset.",
    },
  ],
} as const;

export default function Vaulti5Page() {
  return (
    <>
      <ProductHero
        name="Vaulti5"
        eyebrow="Enterprise password management"
        line="Every credential sealed. Every share accountable."
        body="An enterprise password manager that encrypts every credential on your people’s devices, with the sharing, policy, audit and recovery controls regulated organizations need, and no key that lets Fidar read a vault."
        secondary={{ label: "See the platform", href: "/platform" }}
        chips={["Encrypted on the device", "Post-quantum hybrid", "Evidence for every access"]}
      >
        <VaultStage className="mx-auto w-full max-w-160" />
      </ProductHero>

      <StatementBanner
        eyebrow="Product overview"
        headline="The vault Fidar cannot open."
        body="Vaulti5 is Fidar’s enterprise password manager for banks, governments and regulated organizations. Every credential is encrypted on the user’s device, so Vaulti5’s servers hold only ciphertext and no administrator, and no one at Fidar, can read a vault. Teams still share, fill and recover credentials, and administrators get the policy, audit and access review controls their auditors ask for."
      />

      <NumberedGrid
        {...FEATURES}
        columns={4}
        footer={
          <p className="mt-8 max-w-3xl text-[12px] leading-relaxed text-faint">
            Post-quantum hybrid key protection: in browsers these run in JavaScript libraries and WebCrypto, which use FIPS-approved algorithms
            but are not FIPS-validated modules.
          </p>
        }
      />

      <ProductShowcase figure="vaulti5" {...DIFFERENCE} />

      <NumberedGrid
        {...BEYOND}
        columns={3}
        className="bg-canvas-2"
        footer={
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-mute">
            Also available: encrypted file attachments up to 100 MiB; import from Bitwarden, 1Password, LastPass and browsers, processed on the
            device; passkey and biometric unlock; your logo on the sign-in page; English and Arabic with full right-to-left layout.
          </p>
        }
      />

      <NumberedGrid {...USE_CASES} columns={3} />

      <PageClosing eyebrow="Book a Demo" headline="Give every credential a vault only your people can open." />
    </>
  );
}
