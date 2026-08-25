import type { Metadata } from 'next';
import LegalPage from '@/components/marketing/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What PitchPK collects, why, and who can see it.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      updated="23 August 2026"
      intro="This policy describes what PitchPK collects, why we collect it, and who can see it. It is written to be read, not skimmed past."
      sections={[
        {
          heading: 'What we collect',
          body: [
            'When you create an account we store your name, your mobile number and a hashed password. We do not ask for an email address and we do not collect one.',
            'If you publish a pitch, we store everything you enter into it. If you complete investor verification, we store your organisation, sectors, years of experience and thesis.',
            'We also store the messages and attachments you send inside a deal room, and a record of which pitches you have opened, so founders can see how many distinct people viewed their pitch.',
          ],
        },
        {
          heading: 'Who can see your mobile number',
          body: [
            'Nobody but you. Your number is your login. Other members cannot read it. This is enforced with column-level database permissions, not merely by leaving it off a screen.',
          ],
        },
        {
          heading: 'Who can see your pitch',
          body: [
            'A public pitch can be read by any signed-in member. A pitch marked investors-only can be read only by investors who have completed verification. Draft pitches are visible only to you.',
            'These rules are enforced by row-level security policies in the database, so a pitch you have restricted stays restricted even if someone has its direct link.',
          ],
        },
        {
          heading: 'Deal rooms and attachments',
          body: [
            'A deal room and its messages are readable only by the two members of that room. Files you attach are stored in a private bucket and served through links that expire after one hour.',
          ],
        },
        {
          heading: 'Analytics',
          body: [
            'We record which signed-in member opened which pitch, once per member per pitch, so founders can see a unique-viewer count. Founders see the count, not the identities. We do not run third-party advertising or tracking scripts.',
          ],
        },
        {
          heading: 'Retention and deletion',
          body: [
            'Deleting a pitch permanently removes it, its analytics, and any deal rooms and messages attached to it. Deleting a community post removes it for everyone.',
            'To delete your account entirely, contact us at hello@pitchpk.app and we will remove your profile and everything linked to it.',
          ],
        },
        {
          heading: 'Third parties',
          body: [
            'PitchPK runs on Supabase, which hosts our database, authentication and file storage. Your data is processed there. We do not sell data, and we do not share it with advertisers.',
          ],
        },
        {
          heading: 'Contact',
          body: [
            'Questions about this policy, or a request to access or delete your data: hello@pitchpk.app.',
          ],
        },
      ]}
    />
  );
}
