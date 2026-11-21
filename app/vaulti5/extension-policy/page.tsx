import LegalDoc, { B, Code, H3, Li, List, P, Pre, Quote, Section, Step, Steps, Table, TextLink, sectionsOf } from "@/components/LegalDoc";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

const HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Vaulti5 Extension Policy" }],
  eyebrow: "Vaulti5 extension",
  headline: "Chrome Web Store",
  accent: "listing",
  sub: "The text and answers for the Vaulti5 extension’s Chrome Web Store item (spec 006 D12, T14). The builder owns the store account and submits; this page is what to paste. The builder’s checklist is in extension-revocation.md, section C. Edge Add-ons asks for most of the same answers.",
};

const CONTENTS = [
  { id: "package", title: "Package" },
  { id: "store-listing", title: "Store listing tab" },
  { id: "privacy-practices", title: "Privacy practices tab" },
  { id: "distribution", title: "Distribution tab" },
  { id: "after-upload", title: "After the first upload" },
] as const;

const STORE_LISTING = [
  ["Name", "Vaulti5 (from the manifest)"],
  ["Summary", "Fill your Vaulti5 logins on the right site, without typing or copying passwords. (from the manifest)"],
  ["Category", "Productivity → Tools"],
  ["Language", "English (Arabic added with the Arabic listing)"],
  ["Store icon", <Code>apps/extension/static/icons/unlocked-128.png</Code>],
  [
    "Screenshots",
    "At least one, 1280 × 800 or 640 × 400, with synthetic data only (CLAUDE.md): the popup with a few logins, the fill menu on a login page, and the save prompt",
  ],
  ["Official URL / homepage", "Fidar’s Vaulti5 page"],
  ["Support URL", "Fidar’s support address"],
] as const;

const DESCRIPTION = `Vaulti5 is the enterprise password manager from Fidar. This extension connects to your organisation's Vaulti5 and fills your logins on the sites they belong to.

- Sign in with your organisation's single sign-on or your master password.
- Your vault is encrypted and decrypted only on your device. Vaulti5's servers never see your passwords.
- Logins are offered only on the exact site they were saved for, including inside login frames, so a look-alike site gets nothing.
- Filling always starts with you: click the Vaulti5 icon in a login field, use the right-click menu, or press Ctrl+Shift+L. The extension never submits a form for you.
- Save new logins when you sign in, copy passwords with automatic clipboard clearing, and lock automatically when you're away.
- Your organisation can deploy and configure the extension for everyone through Chrome policy.

You need a Vaulti5 account from your organisation to use this extension.`;

const PERMISSIONS = [
  [
    <>
      Host permissions (<Code>{"http://*/*"}</Code>, <Code>{"https://*/*"}</Code>)
    </>,
    "Vaulti5 shows its fill icon in login fields, offers to save logins after sign-in, and checks which site and frame a login field belongs to before filling, on whatever sites the user keeps logins for. Being present on a page never gives the page a password: filling always starts with the user.",
  ],
  [
    <Code>storage</Code>,
    "The sign-in token, kept only in memory-only session storage, and reading the organisation’s managed policy (server address, blocked sites). Keys and plaintext are never stored; the encrypted vault copy is in the extension’s own IndexedDB.",
  ],
  [<Code>alarms</Code>, "Auto-lock and background sync timers."],
  [<Code>idle</Code>, "Locking the vault when the computer locks or goes idle."],
  [<Code>offscreen</Code>, "A hidden extension page that holds the unlocked vault in memory and clears the clipboard after a copy."],
  [<Code>clipboardWrite</Code>, "Copying a username or password when the user asks."],
  [
    <Code>clipboardRead</Code>,
    "Checking that the clipboard still holds the copied value before clearing it, so the user’s own later copy isn’t erased.",
  ],
  [<Code>identity</Code>, "Single sign-on through the browser’s sign-in window."],
  [<Code>contextMenus</Code>, "The right-click “Fill with Vaulti5” item."],
  [<Code>scripting</Code>, "Adding the fill script to login frames that appear after the page has loaded."],
  [
    <Code>webNavigation</Code>,
    "Reading the browser’s record of a tab’s frames and their origins, so a login is filled only into the frame of the site it belongs to.",
  ],
] as const;

const DATA_USAGE = [
  ["Personally identifiable information", "Yes", "The user’s email address, to sign in to their organisation’s Vaulti5."],
  [
    "Authentication information",
    "Yes",
    "Logins the user saves, sent to the organisation’s Vaulti5 server only end-to-end encrypted. The master password never leaves the device.",
  ],
  ["Website content", "No", ""],
  [
    "Location",
    "Yes",
    "The IP address of each request and the country derived from it on the server, recorded in the security audit log and device list. Not sent to any third party.",
  ],
  ["Web history, user activity, health, financial, personal communications", "No", ""],
] as const;

const section = sectionsOf(CONTENTS);

export const metadata = pageMetadata({
  key: "vaulti5-extension-policy",
  path: "/vaulti5/extension-policy/",
  title: "Vaulti5 Extension Policy",
  description:
    "The Vaulti5 extension’s Chrome Web Store listing: its single purpose, every permission and why it is needed, and the data it collects.",
});

export default function Vaulti5ExtensionPolicyPage() {
  return (
    <>
      <PageHero {...HERO} compact />

      <LegalDoc contents={CONTENTS}>
        <P>The Arabic listing text is still to be written and reviewed by a native speaker (spec 006 manual checks, Part A).</P>

        <Section {...section("package")}>
          <P>
            Upload <Code>{"vaulti5-extension-<version>.zip"}</Code> built by CI (the <Code>extension</Code> job’s{" "}
            <Code>extension-package</Code> artifact), and check its SHA-256 against the <Code>.sha256</Code> file next to it before
            uploading. The zip contains the 128 px store icon (<Code>icons/unlocked-128.png</Code>).
          </P>
        </Section>

        <Section {...section("store-listing")}>
          <Table head={["Field", "Value"]} rows={STORE_LISTING} />

          <H3 note="Paste as is">Description</H3>
          <Pre label="text">{DESCRIPTION}</Pre>
        </Section>

        <Section {...section("privacy-practices")}>
          <H3>Single purpose</H3>
          <Quote>
            Vaulti5 fills, saves and manages the user’s logins from their organisation’s Vaulti5 password vault on the websites they belong
            to.
          </Quote>

          <H3 note="spec 006 D2">Permission justifications</H3>
          <Table head={["Permission", "Justification"]} rows={PERMISSIONS} />

          <P>
            <B>Remote code:</B> No. All code is in the package; the content security policy is{" "}
            <Code>{"script-src 'self' 'wasm-unsafe-eval'"}</Code> (the WebAssembly is the packaged OPAQUE library).
          </P>

          <H3>Data usage</H3>
          <Table head={["Data type", "Collected?", "Notes"]} rows={DATA_USAGE} />

          <P>
            Certify all three: not sold to third parties; not used or transferred for purposes unrelated to the single purpose; not used or
            transferred to determine creditworthiness or for lending.
          </P>

          <P>
            <B>Privacy policy URL:</B> required. The draft is{" "}
            <TextLink href="/vaulti5/privacy-policy/">vaulti5-extension-privacy-policy.md</TextLink>; Fidar reviews it, publishes it at a
            public URL and pastes that URL here. Fidar’s general policy (agenti5.ai/privacy-policy) does not cover the extension, so it is not
            enough on its own.
          </P>
        </Section>

        <Section {...section("distribution")}>
          <List>
            <Li>
              Visibility: <B>Public</B> for anyone to install, or <B>Unlisted</B> for a pilot (installable by link only, and still
              policy-installable).
            </Li>
            <Li>Regions: all regions.</Li>
          </List>
        </Section>

        <Section {...section("after-upload")}>
          <Steps>
            <Step n="01">
              Copy the item’s <B>extension ID</B> from the dashboard (it is assigned at the first upload, before review).
            </Step>
            <Step n="02">
              Give it to the operator for <Code>extension_origins</Code> (<Code>{"chrome-extension://<id>"}</Code>), together with the Edge
              Add-ons ID (<Code>extension-rollout.md</Code>, section 1).
            </Step>
            <Step n="03">
              Switch on <B>verified uploads</B> (Package tab) with Fidar’s upload key, as in the checklist.
            </Step>
            <Step n="04">
              Run the manual checks on the store build (<Code>extension-manual-checks.md</Code>).
            </Step>
          </Steps>
        </Section>
      </LegalDoc>
    </>
  );
}
