import LegalDoc, { Callout, H3, Li, List, P, Section, Table, TextLink, sectionsOf } from "@/components/LegalDoc";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

const HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Vaulti5 for iPhone Privacy Policy" }],
  eyebrow: "Last updated: 27 December 2026",
  headline: "Vaulti5 For iPhone",
  accent: "Privacy Policy",
  sub: "This policy explains how the Vaulti5 iPhone app (the “app”) handles information. Vaulti5 is an enterprise password manager made by Fidar Limited (“Fidar”, “we”, “us”), a company registered in Abu Dhabi Global Market, United Arab Emirates.",
};

const CONTENTS = [
  { id: "summary", title: "Summary" },
  { id: "responsibility", title: "Who is responsible for your data" },
  { id: "information", title: "Information the app handles" },
  { id: "storage", title: "Where your data is stored and who receives it" },
  { id: "staff-access", title: "Access by Fidar staff" },
  { id: "retention", title: "How long we keep information" },
  { id: "rights", title: "Deleting your account and your rights" },
  { id: "contact", title: "Contact" },
] as const;

const RETENTION = [
  ["Encrypted vault items", "Until deleted, or the account is deleted"],
  ["Devices", "Until removed, or the account is deleted"],
  ["Sign-in sessions", "At most 12 hours"],
  ["Security audit events", "365 days by default; your organisation can choose up to 10 years"],
  ["Server logs, including IP addresses", "Up to 90 days"],
  ["Backups", "35 days"],
] as const;

const section = sectionsOf(CONTENTS);

export const metadata = pageMetadata({
  key: "vaulti5-iphone-privacy",
  path: "/vaulti5/iphone-privacy-policy/",
  title: "Vaulti5 for iPhone Privacy Policy",
  description:
    "How the Vaulti5 iPhone app handles information. Your vault items are encrypted and decrypted only on your device, and the app contains no analytics, advertising or tracking.",
});

export default function Vaulti5IphonePrivacyPolicyPage() {
  return (
    <>
      <PageHero {...HERO} compact exactCase />

      <LegalDoc contents={CONTENTS}>
        <P>
          This policy covers the app and the Vaulti5 service it connects to. Our general{" "}
          <TextLink href="https://agenti5.ai/privacy-policy/">privacy policy</TextLink> covers our websites and our other services.
        </P>

        <Section {...section("summary")}>
          <Callout>
            <List>
              <Li>
                Your passwords and other vault items are encrypted and decrypted only on your device. Vaulti5’s servers store them only in
                encrypted form and cannot read them. Nobody at Fidar can read them.
              </Li>
              <Li>Your master password and your encryption keys are never sent to the server.</Li>
              <Li>The app contains no analytics, advertising or tracking.</Li>
              <Li>We do not sell your data or use it for advertising.</Li>
            </List>
          </Callout>
        </Section>

        <Section {...section("responsibility")}>
          <P>
            You use the app because your organisation uses Vaulti5. Your organisation decides who has an account, sets the security policies
            and controls the data in its Vaulti5 account. For that data your organisation is the data controller, and Fidar processes the data
            on its behalf.
          </P>
        </Section>

        <Section {...section("information")}>
          <H3>Information you provide</H3>
          <List>
            <Li>Your name, email address and organisation, used to identify your account and sign you in.</Li>
            <Li>
              Your master password, used on your device to unlock your vault. It proves who you are to the server using a protocol (OPAQUE)
              that never sends the password.
            </Li>
            <Li>
              The items you save (such as usernames, passwords, notes and attachments). They are encrypted on your device before they are
              sent.
            </Li>
          </List>

          <H3>Face ID</H3>
          <P>
            You can turn on Face ID to unlock the app. iOS performs the Face ID check. The app and our servers never receive your face data.
          </P>

          <H3>AutoFill</H3>
          <P>
            If you turn on Vaulti5 as an AutoFill provider in iOS Settings, iOS asks the app for a login when you choose to fill one. The app
            does not read your browsing history or the content of pages.
          </P>

          <H3>Clipboard</H3>
          <P>
            When you copy a value, iOS removes it from the clipboard after a short time, and it is not shared to your other devices through
            Universal Clipboard.
          </P>

          <H3>Device checks</H3>
          <P>
            The app can use Apple’s App Attest service to show the server that it is a genuine copy of the app on an Apple device.
          </P>

          <H3>Devices and activity</H3>
          <P>To protect your account, your organisation’s Vaulti5 server records:</P>
          <List>
            <Li>
              your devices: a name such as “iPhone”, public keys, when the device was added and last used, and the country it was last used
              from (worked out on the server from the IP address);
            </Li>
            <Li>your sign-in sessions, which last at most 12 hours;</Li>
            <Li>
              security audit events, such as sign-ins, unlocks, device approvals and changes to items, with the time, the IP address, and app
              and operating system names and versions.
            </Li>
          </List>
          <P>Your organisation’s administrators can see the audit events for their organisation.</P>

          <H3>Information stored on your device</H3>
          <P>
            Your email address, organisation and server address, your preferences, your device keys (held by iOS) and an encrypted copy of your
            vault. The app locks after a period without use (15 minutes unless your organisation sets another).
          </P>
        </Section>

        <Section {...section("storage")}>
          <P>
            Vaulti5 is hosted on Amazon Web Services (AWS) in Frankfurt, Germany. We share data only with your organisation, with AWS (hosting,
            storage, backups and email delivery on our behalf), and with public authorities where the law requires it.
          </P>
        </Section>

        <Section {...section("staff-access")}>
          <P>
            Fidar staff cannot decrypt your vault. To help with a support request they may look at service records (never vault contents) only
            when your organisation has switched support access on and approved the request, for a limited time. Such access is recorded in your
            organisation’s audit log.
          </P>
        </Section>

        <Section {...section("retention")}>
          <Table head={["Information", "How long"]} rows={RETENTION} />
        </Section>

        <Section {...section("rights")}>
          <P>
            Your organisation controls your account. To have it removed, or to access or correct your data, ask your organisation’s
            administrator. You can also contact us at <TextLink href="mailto:connect@fidar.ai">connect@fidar.ai</TextLink> and we will help
            your organisation respond.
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
