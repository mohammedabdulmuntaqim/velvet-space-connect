import LegalPage from '../components/LegalPage'

const SECTIONS = [
  {
    heading: 'Using Velvet Space Connect',
    paragraphs: [
      'Velvet Space Connect is a marketplace where owners list spaces and guests send booking requests. You must be at least 18 to create an account, and you must give correct information. You are responsible for what happens under your account, so keep your password private.',
    ],
  },
  {
    heading: 'Our role',
    paragraphs: [
      'We connect guests and owners. We are not the owner of any space and we are not a party to the agreement between a guest and an owner.',
      'The website takes no payments. The total shown for a booking is only an estimate, and payment is agreed directly between the guest and the owner.',
    ],
  },
  {
    heading: 'Bookings and cancellations',
    items: [
      'A booking starts as a request. It is confirmed only when the owner accepts it.',
      'Each listing has a cancellation policy: Flexible (free cancellation up to 24 hours before check-in), Moderate (5 days) or Strict (14 days). After that, the guest should contact the owner.',
      'An owner may cancel a confirmed booking before check-in.',
      'After a booking is confirmed, the guest and the owner can see each other\'s contact details for that booking.',
    ],
  },
  {
    heading: 'Owners',
    items: [
      'You must have the right to list the space, and your listing must be accurate and honest.',
      'You may only upload photos that you own or have permission to use.',
      'The address and map link of your listing are public.',
      'Please answer requests on time and honour the bookings you confirm.',
    ],
  },
  {
    heading: 'Guests',
    items: [
      'Please give correct details, follow the house rules of the space, and treat the property and the owner with respect.',
      'Reviews must be honest and about a real stay. You can write one review for each completed stay.',
    ],
  },
  {
    heading: 'What is not allowed',
    items: [
      'Fake or misleading listings, reviews or accounts.',
      'Harassment, hate speech, or illegal content.',
      'Trying to break, overload or bypass the security of the website, or collecting its data automatically.',
      'Sharing other people\'s private information.',
    ],
  },
  {
    heading: 'The AI assistant',
    paragraphs: [
      'The assistant and the AI search can make mistakes. Please check the facts on the listing page. The assistant never confirms a booking and never confirms that a date is available. Availability is checked on the booking card of each listing.',
    ],
  },
  {
    heading: 'Suspension and removal',
    paragraphs: [
      'We may remove listings or reviews and suspend accounts that break these terms. We will try to tell you why.',
    ],
  },
  {
    heading: 'Our responsibility',
    paragraphs: [
      'The website is provided as it is. We do not guarantee that every listing is accurate or available, and we are not responsible for disputes, damage, injury or loss that happens during a stay. Our responsibility is limited as far as the law allows.',
    ],
  },
  {
    heading: 'Changes and law',
    paragraphs: [
      'We may update these terms and will change the date above when we do. These terms are governed by the laws of India. For questions, please use the Contact page.',
    ],
  },
]

export default function Terms() {
  return (
    <LegalPage
      title="Terms and Conditions"
      updated="1 December 2026"
      intro="Please read these terms before you use Velvet Space Connect. By using the website, you agree to them."
      sections={SECTIONS}
    />
  )
}