import { Link } from 'react-router-dom'

type PageKey = 'about' | 'contact' | 'shipping' | 'returns' | 'faq' | 'privacy' | 'terms'

type Section = { heading: string; body: string }

const PAGES: Record<PageKey, { title: string; sections: Section[] }> = {
  about: {
    title: 'About Glowve',
    sections: [
      {
        heading: 'Our story',
        body: 'Glowve is an online store for quality fashion, beauty, jewelry and skincare. We pick products we believe in and deliver them across Nigeria.',
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    sections: [
      {
        heading: 'Get in touch',
        body: 'Email: support@yourdomain.com. Phone/WhatsApp: +234 800 000 0000. We reply within one business day.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Info',
    sections: [
      { heading: 'Delivery time', body: 'Orders arrive in 3 to 5 business days after payment is confirmed.' },
      { heading: 'Shipping cost', body: 'Shipping is ₦2,500. Orders of ₦50,000 or more ship free.' },
    ],
  },
  returns: {
    title: 'Returns',
    sections: [
      {
        heading: '30-day returns',
        body: 'If you are not happy with your order, contact us within 30 days of delivery. Items must be unused and in their original packaging.',
      },
      { heading: 'Refunds', body: 'Approved refunds go back to your original payment method.' },
    ],
  },
  faq: {
    title: 'FAQ',
    sections: [
      { heading: 'How do I pay?', body: 'You can pay by card or bank through Paystack, or choose bank transfer at checkout.' },
      { heading: 'How do I track my order?', body: 'Open My Orders after signing in. Your tracking number appears once the order ships.' },
      { heading: 'Can I change my order?', body: 'Contact us as soon as possible and we will do our best before it ships.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'What we collect',
        body: 'Your name, email, phone number, shipping address and order history, so we can process and deliver your orders.',
      },
      {
        heading: 'Payments',
        body: 'Payments are handled by Paystack. We never see or store your card details.',
      },
      {
        heading: 'How we use it',
        body: 'We use your data only to run your account and fulfil orders, and to send order emails. We do not sell your data.',
      },
      { heading: 'Your rights', body: 'You can ask us to correct or delete your data by contacting us.' },
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      { heading: 'Orders', body: 'An order is confirmed once payment is received. We may cancel an order if an item is out of stock.' },
      { heading: 'Pricing', body: 'All prices are in Nigerian naira (₦) and include no hidden fees beyond shipping and tax shown at checkout.' },
      { heading: 'Returns', body: 'Returns follow our Returns policy.' },
    ],
  },
}

export default function InfoPage({ page }: { page: PageKey }) {
  const { title, sections } = PAGES[page]

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">{title}</h1>
      <div className="space-y-6">
        {sections.map((s) => (
          <div key={s.heading}>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{s.heading}</h2>
            <p className="text-gray-700 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
      <Link to="/" className="inline-block mt-10 text-[#755757] font-semibold hover:underline">
        Back to home
      </Link>
    </div>
  )
}