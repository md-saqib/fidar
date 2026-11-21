import LegalDoc, { Callout, Li, List, P, Quote, Section, Table, TextLink, sectionsOf } from "@/components/LegalDoc";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

const HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Permissions and data use" }],
  headline: "Vaulti5 browser extension:",
  accent: "permissions and data use",
  sub: "The Vaulti5 extension for Google Chrome and Microsoft Edge connects to your organisation’s Vaulti5 and fills your logins on the sites they belong to. Vaulti5 is the enterprise password manager from Fidar.",
};

const CONTENTS = [
  { id: "what-it-does", title: "What the extension does" },
  { id: "single-purpose", title: "Single purpose" },
  { id: "permissions", title: "Why the extension needs each permission" },
  { id: "data", title: "Data the extension uses" },
  { id: "contact", title: "Contact" },
] as const;

const PERMISSIONS = [
  [
    "Access to all websites",
    "To show the fill icon in login fields, offer to save logins after you sign in, and check which site and frame a login field belongs to before filling, on whichever sites you keep logins for. Being present on a page never gives the page a password: filling always starts with you.",
  ],
  [
    "Storage",
    "To keep your sign-in session in memory-only storage and to read your organisation’s browser policy (server address, blocked sites). Keys and unencrypted vault data are never stored.",
  ],
  ["Alarms", "Auto-lock and background sync timers."],
  ["Idle detection", "Locking the vault when your computer locks or goes idle."],
  ["Offscreen document", "A hidden extension page that holds the unlocked vault in memory and clears the clipboard after a copy."],
  ["Clipboard write", "Copying a username or password when you ask."],
  [
    "Clipboard read",
    "Checking that the clipboard still holds the value the extension copied before clearing it, so your own later copy isn’t erased.",
  ],
  ["Identity", "Single sign-on through the browser’s sign-in window."],
  ["Context menus", "The right-click “Fill with Vaulti5” item."],
  ["Scripting", "Adding the fill script to login frames that appear after a page has loaded."],
  [
    "Web navigation",
    "Reading the browser’s record of a tab’s frames and their origins, so a login is filled only into the frame of the site it belongs to.",
  ],
] as const;

const DATA = [
  ["Personal information", "Yes", "Your email address, to sign you in to your organisation’s Vaulti5."],
  [
    "Authentication information",
    "Yes",
    "The logins you save, sent to your organisation’s Vaulti5 server only end-to-end encrypted. Your master password never leaves your device.",
  ],
  [
    "Location",
    "Yes",
    "The IP address of each request, and the country derived from it on the server, recorded in your organisation’s security audit log and device list. Not shared with any third party.",
  ],
  ["Website content", "No", ""],
  ["Web history, user activity, health, financial information, personal communications", "No", ""],
] as const;

const section = sectionsOf(CONTENTS);

export const metadata = pageMetadata({
  key: "vaulti5-extension-policy",
  path: "/vaulti5/extension-policy/",
  title: "Vaulti5 Browser Extension: Permissions and Data Use",
  description:
    "The Vaulti5 extension for Google Chrome and Microsoft Edge connects to your organisation’s Vaulti5 and fills your logins on the sites they belong to. Vaulti5 is the enterprise password manager from Fidar.",
});

export default function Vaulti5ExtensionPolicyPage() {
  return (
    <>
      <PageHero {...HERO} compact />

      <LegalDoc contents={CONTENTS}>
        <P>
          For full details of how your information is handled, see the{" "}
          <TextLink href="/vaulti5/privacy-policy/">Vaulti5 browser extension privacy policy</TextLink>.
        </P>

        <Section {...section("what-it-does")}>
          <List>
            <Li>Sign in with your organisation’s single sign-on or your master password.</Li>
            <Li>Your vault is encrypted and decrypted only on your device. Vaulti5’s servers never see your passwords.</Li>
            <Li>
              Logins are offered only on the exact site they were saved for, including inside login frames, so a look-alike site gets
              nothing.
            </Li>
            <Li>
              Filling always starts with you: click the Vaulti5 icon in a login field, use the right-click menu, or press Ctrl+Shift+L. The
              extension never submits a form for you.
            </Li>
            <Li>
              Save new logins when you sign in, copy passwords with automatic clipboard clearing, and lock automatically when you’re away.
            </Li>
            <Li>Your organisation can deploy and configure the extension for everyone through browser policy.</Li>
          </List>
          <P>You need a Vaulti5 account from your organisation to use the extension.</P>
        </Section>

        <Section {...section("single-purpose")}>
          <Quote>
            Vaulti5 fills, saves and manages your logins from your organisation’s Vaulti5 password vault on the websites they belong to.
          </Quote>
        </Section>

        <Section {...section("permissions")}>
          <Table head={["Permission", "Why"]} rows={PERMISSIONS} />
          <P>The extension runs only the code in its published package. It loads no code from the internet.</P>
        </Section>

        <Section {...section("data")}>
          <Table head={["Data", "Used?", "How"]} rows={DATA} />
          <P>
            Fidar does not sell this data, does not use or transfer it for any purpose other than the extension’s single purpose, and does
            not use or transfer it to determine creditworthiness or for lending.
          </P>
        </Section>

        <Section {...section("contact")}>
          <Callout>
            <address className="not-italic">
              <P>
                Fidar Limited, Abu Dhabi Global Market, Abu Dhabi, United Arab Emirates. Email:{" "}
                <TextLink href="mailto:connect@fidar.ai">connect@fidar.ai</TextLink>
              </P>
            </address>
          </Callout>
        </Section>
      </LegalDoc>
    </>
  );
}
