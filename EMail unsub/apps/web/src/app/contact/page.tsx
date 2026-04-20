import Link from 'next/link'

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-indigo-600">
              InboxNuke
            </Link>
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900 transition"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
        <p className="text-gray-600 mb-8">We're here to help! Reach out to us anytime.</p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Get in Touch</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <span className="text-2xl mr-3">📧</span>
                  General Support
                </h3>
                <a href="mailto:support@inboxnuke.com" className="text-indigo-600 hover:text-indigo-700">
                  support@inboxnuke.com
                </a>
                <p className="text-sm text-gray-600 mt-1">For general questions and support</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <span className="text-2xl mr-3">🔒</span>
                  Privacy Inquiries
                </h3>
                <a href="mailto:privacy@inboxnuke.com" className="text-indigo-600 hover:text-indigo-700">
                  privacy@inboxnuke.com
                </a>
                <p className="text-sm text-gray-600 mt-1">For privacy-related questions and data requests</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <span className="text-2xl mr-3">⚖️</span>
                  Legal
                </h3>
                <a href="mailto:legal@inboxnuke.com" className="text-indigo-600 hover:text-indigo-700">
                  legal@inboxnuke.com
                </a>
                <p className="text-sm text-gray-600 mt-1">For legal matters and compliance</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <span className="text-2xl mr-3">💼</span>
                  Business & Partnerships
                </h3>
                <a href="mailto:business@inboxnuke.com" className="text-indigo-600 hover:text-indigo-700">
                  business@inboxnuke.com
                </a>
                <p className="text-sm text-gray-600 mt-1">For business inquiries and partnerships</p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Quick Links</h2>
              <ul className="space-y-4">
                <li>
                  <Link href="/privacy-policy" className="text-indigo-600 hover:text-indigo-700 flex items-center">
                    <span className="mr-2">→</span>
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-indigo-600 hover:text-indigo-700 flex items-center">
                    <span className="mr-2">→</span>
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/sign-up" className="text-indigo-600 hover:text-indigo-700 flex items-center">
                    <span className="mr-2">→</span>
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link href="/sign-in" className="text-indigo-600 hover:text-indigo-700 flex items-center">
                    <span className="mr-2">→</span>
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div className="bg-indigo-50 rounded-lg p-8 border-2 border-indigo-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Response Time</h3>
              <p className="text-gray-700 mb-4">
                We typically respond to all inquiries within 24-48 hours during business days.
              </p>
              <p className="text-sm text-gray-600">
                For urgent issues, please mark your email as "URGENT" in the subject line.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I delete my account?</h3>
              <p className="text-gray-700">
                You can delete your account from your dashboard settings. All your data will be permanently removed within 30 days.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Is my email data stored?</h3>
              <p className="text-gray-700">
                No. We have a strict zero-storage policy for email content. Only sender information and unsubscribe metadata is retained for your reference.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I cancel my subscription anytime?</h3>
              <p className="text-gray-700">
                Yes! You can cancel your subscription at any time from your dashboard. No questions asked.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Which email providers do you support?</h3>
              <p className="text-gray-700">
                We support Gmail, Outlook, Yahoo, iCloud, and any IMAP-compatible email service.
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600">
          <p>&copy; 2026 InboxNuke. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
