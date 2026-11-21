import LegalDoc, { B, Callout, H3, Li, List, P, Section, Table, TextLink, sectionsOf } from "@/components/LegalDoc";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

const HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Vaulti5 Privacy Policy" }],
  eyebrow: "Last updated: 21 November 2026",
  headline: "Vaulti5 browser extension",
  accent: "privacy policy",
  sub: "This policy explains how the Vaulti5 browser extension for Google Chrome and Microsoft Edge (the “extension”) handles information. Vaulti5 is an enterprise password manager made by Fidar Limited (“Fidar”, “we”, “us”), a company registered in Abu Dhabi Global Market, United Arab Emirates.",
};

const CONTENTS = [
  { id: "summary", title: "Summary" },
  { id: "responsibility", title: "Who is responsible for your data" },
  { id: "information", title: "Information the extension handles" },
  { id: "organisation-settings", title: "Settings from your organisation" },
  { id: "single-sign-on", title: "Single sign-on" },
  { id: "storage", title: "Where your data is stored" },
  { id: "sharing", title: "Who we share information with" },
  { id: "staff-access", title: "Access by Fidar staff" },
  { id: "retention", title: "How long we keep information" },
  { id: "security", title: "Security" },
  { id: "rights", title: "Your rights" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
] as const;

const RETENTION = [
  ["Encrypted vault items", "Until they are deleted, or the account is deleted"],
  ["Devices", "Until you or your organisation removes the device, or the account is deleted"],
  ["Sign-in sessions", "At most 12 hours"],
  ["Security audit events", "365 days by default; your organisation can choose up to 10 years, or keep events longer under a legal hold"],
  ["Server logs, which include IP addresses", "Up to 90 days"],
  ["Backups", "35 days"],
  ["Pending device approval requests and their IP address", "About one day"],
] as const;

const section = sectionsOf(CONTENTS);

export const metadata = pageMetadata({
  key: "vaulti5-privacy",
  path: "/vaulti5/privacy-policy/",
  title: "Vaulti5 Browser Extension Privacy Policy",
  description:
    "How the Vaulti5 browser extension for Google Chrome and Microsoft Edge handles information. Your vault is encrypted and decrypted only on your device, and the extension contains no analytics, advertising or tracking.",
});

export default function Vaulti5PrivacyPolicyPage() {
  return (
    <>
      <PageHero {...HERO} compact />

      <LegalDoc contents={CONTENTS}>
        <P>
          This policy covers the extension and the Vaulti5 service it connects to. Our general{" "}
          <TextLink href="https://agenti5.ai/privacy-policy/">privacy policy</TextLink> covers our websites and our other services.
        </P>

        <Section {...section("summary")}>
          <Callout>
            <List>
              <Li>
                Your passwords and other vault items are encrypted and decrypted only on your device. Vaulti5’s servers store them only in
                encrypted form and cannot read them. Nobody at Fidar can read them.
              </Li>
              <Li>Your master password and your encryption keys never leave your device.</Li>
              <Li>
                The extension connects only to your organisation’s Vaulti5 server and, if your organisation uses single sign-on, to your
                organisation’s sign-in provider. It connects to no other service.
              </Li>
              <Li>The extension contains no analytics, advertising, tracking or error reporting.</Li>
              <Li>The extension does not collect your browsing history or the content of the web pages you visit.</Li>
              <Li>We do not sell your data, use it for advertising, or use it to decide creditworthiness or for lending.</Li>
            </List>
          </Callout>
        </Section>

        <Section {...section("responsibility")}>
          <P>
            You use the extension because your organisation (for example, your employer) uses Vaulti5. Your organisation decides who has an
            account, sets the security policies and controls the data in its Vaulti5 account. For that data, your organisation is the data
            controller, and Fidar processes the data on your organisation’s behalf under our agreement with them.
          </P>
          <P>If you have a question about how your organisation uses Vaulti5, please contact your organisation’s administrator first.</P>
        </Section>

        <Section {...section("information")}>
          <H3>Information you provide</H3>
          <List>
            <Li>
              <B>Your email address and organisation.</B> These are used to sign you in to your organisation’s Vaulti5. The extension
              remembers your email address, organisation and server address on your device so that you do not have to type them each time.
            </Li>
            <Li>
              <B>Your master password.</B> You type it to unlock your vault. It is used on your device to derive your encryption keys and to
              prove who you are to the server, using a protocol (OPAQUE) that never sends the password, or anything from which the server
              could recover it. Your master password is never stored or sent.
            </Li>
            <Li>
              <B>The items you save</B>, such as website addresses, usernames, passwords and notes, and your per-site settings, such as sites
              where you have asked the extension not to offer saving. These are encrypted on your device before they are sent, so the server
              stores only encrypted data.
            </Li>
          </List>

          <H3>Information the extension reads on websites</H3>
          <List>
            <Li>
              To show its fill icon and fill your logins, the extension looks at the login forms on the pages you visit: which fields are
              username and password fields, and which website and frame each field belongs to. It does not read the text, labels or other
              content of pages, and it never sends web addresses or page content to the server.
            </Li>
            <Li>
              When you sign in to a website, the extension reads the username and password you submitted, once, so that it can offer to save
              or update the login. They are kept only in memory on your device and are discarded after five minutes, or sooner if you dismiss
              the offer. They leave your device only if you choose to save them, and then only in encrypted form.
            </Li>
            <Li>
              The extension fills a login only when you ask it to (by clicking its icon in a field, using the right-click menu or using the
              keyboard shortcut), and only on the exact website the login was saved for. It never submits a form for you.
            </Li>
            <Li>The extension does not run in private windows (Incognito in Chrome, InPrivate in Edge).</Li>
          </List>

          <H3>Clipboard</H3>
          <P>
            When you ask the extension to copy a username or password, it places it on your clipboard. After a delay (30 seconds, unless your
            organisation sets a different delay), the extension reads the clipboard once and clears it only if it still contains the value it
            copied, so that anything you copied afterwards is not erased. For this check the extension keeps only a one-way fingerprint of the
            copied value in memory, never the value itself.
          </P>

          <H3>Information about your devices and activity</H3>
          <P>To protect your account and your organisation, your organisation’s Vaulti5 server records:</P>
          <List>
            <Li>
              <B>Your devices</B>: a name such as “Chrome extension on macOS”, the device’s public keys, when the device was added and last
              used, and the country it was last used from.
            </Li>
            <Li>
              <B>Your sign-in sessions</B>, which last at most 12 hours. The server keeps only a one-way fingerprint of the session token, not
              the token itself.
            </Li>
            <Li>
              <B>Security audit events</B>, such as sign-ins, unlocks, device approvals, changes to vault items, and filling or copying an
              item. Each event records the account, device and item involved, the time, the IP address the request came from, and the app,
              browser and operating system names and versions (not the full browser identification string). Events from the extension identify
              items and vaults by an internal ID only, never by a web address, username or value.
            </Li>
          </List>
          <P>
            Your organisation’s administrators can see the audit events for their organisation. Your organisation and Fidar use them to keep
            accounts secure, to investigate security incidents, and to meet audit and regulatory obligations.
          </P>
          <P>
            The country is determined on the server from your IP address, using a database kept on the server. Your IP address is not sent to
            any other service for this purpose.
          </P>

          <H3>Information stored on your device</H3>
          <P>The extension stores on your device:</P>
          <List>
            <Li>your email address, organisation and server address, and your display preferences (language and theme);</Li>
            <Li>your device keys, stored by the browser in a form that cannot be exported;</Li>
            <Li>an encrypted copy of your vault, so that it opens quickly.</Li>
          </List>
          <P>
            Your sign-in token is kept only in the browser’s memory and is removed when the browser closes. The decrypted contents of your vault
            are kept only in memory while your vault is unlocked, and are cleared when it locks.
          </P>
          <P>
            Your vault locks after 15 minutes without activity, when your computer’s screen locks, when you close the browser, and when your
            session reaches 12 hours. Your organisation can change some of these settings.
          </P>
        </Section>

        <Section {...section("organisation-settings")}>
          <P>
            Your organisation can configure the extension through browser policy: its server address, its organisation name, websites where
            the extension must not fill, and which websites count as the same site. These settings do not contain any secrets.
          </P>
        </Section>

        <Section {...section("single-sign-on")}>
          <P>
            If your organisation uses single sign-on, the extension opens your organisation’s sign-in provider (for example, Microsoft Entra ID
            or Okta) in a browser sign-in window. That provider processes your sign-in under its own terms and its agreement with your
            organisation. The extension does not see the password you enter with that provider.
          </P>
        </Section>

        <Section {...section("storage")}>
          <P>
            Vaulti5 is hosted on Amazon Web Services (AWS). Each organisation’s data is stored in one region, agreed with the organisation, and
            its encrypted vault data, audit log and backups stay in that region. Our first region is the United Arab Emirates. Emails from
            Vaulti5, such as sign-in and account notifications, are sent through AWS in the same region.
          </P>
        </Section>

        <Section {...section("sharing")}>
          <P>We do not sell personal data. We share it only with:</P>
          <List>
            <Li>
              <B>Your organisation</B>, which controls its Vaulti5 account;
            </Li>
            <Li>
              <B>AWS</B>, which hosts and stores the service, its backups and its email delivery on our behalf; and
            </Li>
            <Li>
              <B>public authorities</B>, where the law requires us to.
            </Li>
          </List>
          <P>Because vault items are encrypted on your device, we cannot read them and cannot give their contents to anyone.</P>
        </Section>

        <Section {...section("staff-access")}>
          <P>
            Fidar staff cannot decrypt your vault. To help with a support request, Fidar staff may look at service metadata (such as account,
            device or audit records, never vault contents) only when your organisation has switched support access on and approved the specific
            request, for a limited time. Every such access is recorded in your organisation’s audit log.
          </P>
        </Section>

        <Section {...section("retention")}>
          <Table head={["Information", "How long we keep it"]} rows={RETENTION} />
          <P>
            When your organisation deactivates your account, your sessions end and your devices are blocked immediately. Your account is
            deleted after your organisation’s retention period (30 days unless your organisation sets a different period). A minimal record
            (your account ID, email address, name and public keys) is kept with the audit log so that the log stays complete, and is deleted
            with it.
          </P>
          <P>
            When a device is removed, its sessions end. The next time someone tries to unlock the extension on that device, it deletes its
            encrypted copy of the vault and its device keys. Signing out of the extension deletes the encrypted copy of the vault from your
            device.
          </P>
        </Section>

        <Section {...section("security")}>
          <P>
            Vault items are encrypted on your device with AES-256-GCM, an algorithm approved under the US Federal Information Processing
            Standards (FIPS). All connections to the server use HTTPS. The extension runs only the code included in its published package and
            does not load code from the internet.
          </P>
        </Section>

        <Section {...section("rights")}>
          <P>
            Depending on where you live, you may have the right to access, correct or delete your personal data, or to object to or restrict
            how it is used. Because your organisation controls your Vaulti5 account, please send requests to your organisation’s administrator
            first. You can also contact us at <TextLink href="mailto:connect@fidar.ai">connect@fidar.ai</TextLink>, and we will help your
            organisation to respond.
          </P>
        </Section>

        <Section {...section("changes")}>
          <P>
            If we change this policy, we will publish the new version here and update the date at the top. If a change affects what the
            extension collects, we will update the extension’s store listing at the same time.
          </P>
        </Section>

        <Section {...section("contact")}>
          <Callout>
            <address className="space-y-2 not-italic">
              <P>Fidar Limited, Abu Dhabi Global Market, Abu Dhabi, United Arab Emirates</P>
              <P>
                Email: <TextLink href="mailto:connect@fidar.ai">connect@fidar.ai</TextLink>
              </P>
            </address>
          </Callout>
        </Section>
      </LegalDoc>
    </>
  );
}
