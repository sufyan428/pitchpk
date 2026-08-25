import type { Metadata } from 'next';
import LegalPage from '@/components/marketing/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of service',
  description: 'The rules for using PitchPK.',
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of service"
      updated="23 August 2026"
      intro="By creating a PitchPK account you agree to these terms. They exist to keep the marketplace usable and honest for both founders and investors."
      sections={[
        {
          heading: 'What PitchPK is',
          body: [
            'PitchPK is a platform that introduces founders to investors and hosts the conversation between them. We are not a broker, a dealer, an investment adviser or a placement agent. We do not raise funds, negotiate terms, or take part in any transaction.',
          ],
        },
        {
          heading: 'Your account',
          body: [
            'Your mobile number identifies your account and cannot be transferred. You are responsible for keeping your password secret and for everything done through your account. One person, one account.',
          ],
        },
        {
          heading: 'What you publish',
          body: [
            'You keep ownership of everything you publish. By publishing a pitch you grant us permission to display it to the members you have chosen to make it visible to.',
            'You must not publish anything false or misleading about your business, its traction, or its financial position. Investors make decisions on the basis of what you write.',
          ],
        },
        {
          heading: 'No investment advice, no guarantees',
          body: [
            'Nothing on PitchPK is investment advice. Investors are responsible for their own due diligence and their own decisions. Early-stage investing carries a real risk of total loss of capital.',
            'We do not verify the accuracy of any pitch. Investor verification confirms the information an investor supplied about themselves; it is not an endorsement, an accreditation check, or a guarantee of funds.',
          ],
        },
        {
          heading: 'Confidentiality',
          body: [
            'Material shared inside a deal room is for the two members of that room. Do not redistribute another member’s confidential information outside the room without their written permission.',
          ],
        },
        {
          heading: 'Acceptable use',
          body: [
            'Do not impersonate anyone, scrape the platform, attempt to bypass its access controls, send unsolicited bulk messages, or post unlawful, abusive or fraudulent content. We may suspend or remove accounts that do.',
          ],
        },
        {
          heading: 'Availability',
          body: [
            'We aim to keep PitchPK available and correct, but it is provided as-is. We are not liable for indirect or consequential losses, or for any investment outcome arising from an introduction made through the platform.',
          ],
        },
        {
          heading: 'Governing law and changes',
          body: [
            'These terms are governed by the laws of the Islamic Republic of Pakistan.',
            'We may update these terms; the date at the top of this page shows when they last changed. Continuing to use PitchPK after a change means you accept the updated terms.',
          ],
        },
      ]}
    />
  );
}
