import Link from 'next/link'

export default function TermsPage() {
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
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Service</h1>
        <p className="text-gray-600 mb-8">Last Updated: February 13, 2026</p>

        <div className="bg-white rounded-lg shadow-md p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              By accessing and using InboxNuke ("the Service"), you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Description of Service</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              InboxNuke provides an email cleanup service that:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Scans your email inbox for newsletters and marketing emails</li>
              <li>Identifies unsubscribe links and options</li>
              <li>Processes unsubscribe requests on your behalf</li>
              <li>Provides analytics on your email cleanup activities</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Accounts</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              To use the Service, you must:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Be at least 13 years of age</li>
              <li>Provide accurate and complete registration information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Notify us immediately of any unauthorized access</li>
              <li>Be responsible for all activities under your account</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Email Access and Permissions</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              By connecting your email account, you grant InboxNuke permission to:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Read email metadata (sender, subject, headers)</li>
              <li>Access unsubscribe links in emails</li>
              <li>Send unsubscribe requests on your behalf</li>
              <li>Store sender information for your reference</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3 font-semibold">
              We do NOT read or store email body content. All emails are processed in real-time and immediately discarded.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Subscription and Payment</h2>
            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">5.1 Free Tier</h3>
            <p className="text-gray-700 leading-relaxed">
              The free tier includes limited unsubscribe operations per month. Usage limits are clearly displayed in your dashboard.
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">5.2 Paid Subscriptions</h3>
            <p className="text-gray-700 leading-relaxed mb-3">
              Paid subscriptions provide:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Increased or unlimited unsubscribe operations</li>
              <li>Priority support</li>
              <li>Advanced features</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">5.3 Billing</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Subscriptions are billed monthly or annually</li>
              <li>Payments are processed securely through Stripe</li>
              <li>You may cancel at any time</li>
              <li>Refunds are provided on a case-by-case basis</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Acceptable Use</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              You agree NOT to:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Use the Service for any illegal purpose</li>
              <li>Violate any laws or regulations</li>
              <li>Abuse, harass, or harm others</li>
              <li>Attempt to gain unauthorized access to the Service</li>
              <li>Interfere with or disrupt the Service</li>
              <li>Use automated tools to access the Service (except as provided)</li>
              <li>Reverse engineer or attempt to extract source code</li>
              <li>Resell or redistribute the Service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Service Limitations</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              We strive to provide reliable service, but:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>The Service is provided "as is" without warranties</li>
              <li>We do not guarantee 100% uptime</li>
              <li>Some unsubscribe requests may fail due to sender issues</li>
              <li>Email provider limitations may affect functionality</li>
              <li>We may modify or discontinue features with notice</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Intellectual Property</h2>
            <p className="text-gray-700 leading-relaxed">
              All content, features, and functionality of the Service are owned by InboxNuke and protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, or distribute any part of the Service without permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Termination</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              We may terminate or suspend your account:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>For violation of these terms</li>
              <li>For fraudulent or illegal activity</li>
              <li>For extended periods of inactivity</li>
              <li>At our discretion with or without notice</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              You may terminate your account at any time through your account settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Limitation of Liability</h2>
            <p className="text-gray-700 leading-relaxed">
              To the maximum extent permitted by law, InboxNuke shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or other intangible losses resulting from your use of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Indemnification</h2>
            <p className="text-gray-700 leading-relaxed">
              You agree to indemnify and hold InboxNuke harmless from any claims, damages, losses, or expenses arising from your use of the Service or violation of these terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Changes to Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to modify these terms at any time. We will notify users of significant changes via email or through the Service. Continued use after changes constitutes acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Governing Law</h2>
            <p className="text-gray-700 leading-relaxed">
              These terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law provisions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">14. Contact Information</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              For questions about these terms, contact us:
            </p>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700"><strong>Email:</strong> legal@inboxnuke.com</p>
              <p className="text-gray-700"><strong>Support:</strong> support@inboxnuke.com</p>
            </div>
          </section>

          <section className="border-t pt-6">
            <p className="text-sm text-gray-600 italic">
              By using InboxNuke, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
            </p>
          </section>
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
