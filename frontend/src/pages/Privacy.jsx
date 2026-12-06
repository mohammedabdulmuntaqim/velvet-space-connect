import LegalPage from '../components/LegalPage'

const SECTIONS = [
  {
    heading: 'Information we collect',
    items: [
      'Account details: your name, email address, a securely hashed password, your role (guest or owner) and, if you give it, your phone number.',
      'Booking details: dates, number of guests, the contact details you confirm for a booking, and the estimated total.',
      'Listing details (owners): title, description, address, Google Maps link, price and photos.',
      'Reviews you write.',
      'Messages you send through the contact form, and the text you type or speak to the AI assistant.',
      'Technical details: your IP address and browser type, kept with your login sessions for security.',
    ],
  },
  {
    heading: 'How we use it',
    items: [
      'To run the marketplace and show listings.',
      'To send verification codes, booking updates and security emails.',
      'To protect the website against fraud, abuse and misuse.',
      'To answer your messages.',
    ],
  },
  {
    heading: 'Who can see your information',
    paragraphs: [
      'Your phone number and email are never shown publicly. When an owner confirms a booking, the guest and the owner can see each other\'s contact details for that booking only.',
      'The address and map link of a listing are public, because guests need them. Reviews show only the first name of the reviewer.',
      'Administrators can manage accounts, listings and reviews, and see an overview of bookings without the guests\' contact details.',
    ],
  },
  {
    heading: 'Services we use',
    items: [
      'Cloudinary stores and delivers listing photos.',
      'An email service sends our emails.',
      'Google Gemini powers the AI features. It receives only the text you type or speak to the assistant, your search sentence, or public listing facts. It never receives your contact details.',
      'Your browser\'s speech recognition: Chrome and Edge turn your voice into text using their own online services.',
      'MongoDB Atlas and our hosting provider store and serve the data.',
    ],
  },
  {
    heading: 'Cookies and local storage',
    paragraphs: [
      'We use two secure, HTTP-only cookies to keep you logged in: a short-lived access cookie (15 minutes) and a refresh cookie (up to 7 days). Your browser\'s local storage keeps your light or dark theme and your voice-reply setting.',
      'We do not use advertising or tracking cookies.',
    ],
  },
  {
    heading: 'How long we keep it',
    items: [
      'Login sessions expire automatically.',
      'Verification codes expire after 10 minutes.',
      'Notifications are deleted after 90 days.',
      'Bookings, listings and reviews are kept while your account exists, and as needed for records and disputes.',
    ],
  },
  {
    heading: 'Your choices',
    paragraphs: [
      'You can update your name and phone number in Profile settings, hide or delete your listings, and reset your password at any time. To ask for your account or data to be deleted or exported, please use the Contact page.',
    ],
  },
  {
    heading: 'Security',
    paragraphs: [
      'We hash passwords, protect login cookies from scripts, limit repeated attempts, and check permissions on the server. No website is perfectly secure, so please use a strong, unique password.',
    ],
  },
  {
    heading: 'Children',
    paragraphs: ['Velvet Space Connect is not meant for people under 18.'],
  },
  {
    heading: 'Changes and contact',
    paragraphs: [
      'We may update this policy and will change the date above when we do. If you have questions, please use the Contact page.',
    ],
  },
]

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="1 December 2026"
      intro="This policy explains what information Velvet Space Connect collects, how we use it, and who can see it. By using the website, you agree to it."
      sections={SECTIONS}
    />
  )
}