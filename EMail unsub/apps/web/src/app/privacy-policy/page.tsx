import Link from 'next/link'

export default function PrivacyPolicyPage() {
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
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
        <p className="text-gray-600 mb-8">Last Updated: February 13, 2026</p>

        <div className="bg-white rounded-lg shadow-md p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Introduction</h2>
            <p className="text-gray-700 leading-relaxed">
              InboxNuke ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our email cleanup service. Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the application.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Information We Collect</h2>
            
            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">2.1 Personal Information</h3>
            <p className="text-gray-700 leading-relaxed mb-3">
              We collect personal information that you voluntarily provide to us when you register for an account, including:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Name and email address</li>
              <li>Account credentials (encrypted)</li>
              <li>Payment information (processed securely through Stripe)</li>
              <li>Email provider connection details (OAuth tokens, encrypted credentials)</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">2.2 Email Metadata</h3>
            <p className="text-gray-700 leading-relaxed mb-3">
              When scanning your inbox, we temporarily process email metadata including:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Sender email addresses and names</li>
              <li>Subject lines</li>
              <li>Unsubscribe links and headers</li>
              <li>Email dates and message IDs</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3 font-semibold">
              Important: We do NOT store email content. All email body content is immediately discarded after processing.
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">2.3 Usage Data</h3>
            <p className="text-gray-700 leading-relaxed">
              We automatically collect certain information when you use our service, including:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Device information (browser type, operating system)</li>
              <li>IP address and location data</li>
              <li>Usage statistics (features used, scan frequency)</li>
              <li>Error logs and performance data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. How We Use Your Information</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              We use the information we collect for the following purposes:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>To provide and maintain our email cleanup service</li>
              <li>To scan your inbox and identify unsubscribe opportunities</li>
              <li>To process unsubscribe requests on your behalf</li>
              <li>To manage your account and subscription</li>
              <li>To send you service-related notifications</li>
              <li>To improve our service and develop new features</li>
              <li>To detect and prevent fraud or abuse</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Data Storage and Security</h2>
            
            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">4.1 Zero Email Storage Policy</h3>
            <p className="text-gray-700 leading-relaxed mb-3">
              InboxNuke operates on a strict zero-storage policy for email content:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Email bodies are NEVER stored in our database</li>
              <li>Emails are scanned in real-time and immediately discarded</li>
              <li>Only sender information and unsubscribe metadata is retained</li>
              <li>Unsubscribe records are kept for your reference only</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">4.2 Encryption</h3>
            <p className="text-gray-700 leading-relaxed">
              We implement industry-standard security measures:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>All email provider credentials are encrypted using AES-256-GCM</li>
              <li>Data in transit is protected using TLS/SSL encryption</li>
              <li>OAuth tokens are securely stored and regularly rotated</li>
              <li>Database access is restricted and monitored</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">4.3 Data Retention</h3>
            <p className="text-gray-700 leading-relaxed">
              We retain your data as follows:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Account information: Until you delete your account</li>
              <li>Unsubscribe records: Until you delete your account or remove them</li>
              <li>Usage logs: 90 days</li>
              <li>Payment records: As required by law (typically 7 years)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Information Sharing and Disclosure</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              We do not sell, trade, or rent your personal information. We may share your information only in the following circumstances:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Service Providers:</strong> With trusted third-party services (Clerk for authentication, Stripe for payments) who assist in operating our service</li>
              <li><strong>Legal Requirements:</strong> When required by law, court order, or government regulation</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
              <li><strong>Protection of Rights:</strong> To protect our rights, privacy, safety, or property</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Third-Party Services</h2>
            
            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">6.1 Authentication (Clerk)</h3>
            <p className="text-gray-700 leading-relaxed">
              We use Clerk for user authentication. Clerk's privacy policy can be found at: https://clerk.com/privacy
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">6.2 Payment Processing (Stripe)</h3>
            <p className="text-gray-700 leading-relaxed">
              Payment information is processed by Stripe. We do not store credit card details. Stripe's privacy policy: https://stripe.com/privacy
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-4">6.3 Email Providers</h3>
            <p className="text-gray-700 leading-relaxed">
              When you connect your email account, you grant us permission to access your inbox through the provider's API (Gmail, Outlook, etc.). We only request the minimum permissions necessary to scan for unsubscribe links.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Your Privacy Rights</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              Depending on your location, you may have the following rights:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Correction:</strong> Request correction of inaccurate data</li>
              <li><strong>Deletion:</strong> Request deletion of your account and data</li>
              <li><strong>Portability:</strong> Request your data in a portable format</li>
              <li><strong>Objection:</strong> Object to processing of your data</li>
              <li><strong>Restriction:</strong> Request restriction of data processing</li>
              <li><strong>Withdrawal:</strong> Withdraw consent at any time</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              To exercise these rights, please contact us at privacy@inboxnuke.com
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. GDPR Compliance (EU Users)</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              If you are located in the European Economic Area (EEA), we process your data based on the following legal grounds:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Contract:</strong> Processing necessary to provide our service</li>
              <li><strong>Consent:</strong> You have given explicit consent</li>
              <li><strong>Legitimate Interest:</strong> For service improvement and fraud prevention</li>
              <li><strong>Legal Obligation:</strong> To comply with applicable laws</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. CCPA Compliance (California Users)</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              California residents have additional rights under the California Consumer Privacy Act (CCPA):
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Right to know what personal information is collected</li>
              <li>Right to know if personal information is sold or disclosed</li>
              <li>Right to opt-out of the sale of personal information (we do not sell data)</li>
              <li>Right to deletion of personal information</li>
              <li>Right to non-discrimination for exercising CCPA rights</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Children's Privacy</h2>
            <p className="text-gray-700 leading-relaxed">
              Our service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you believe we have collected information from a child under 13, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. International Data Transfers</h2>
            <p className="text-gray-700 leading-relaxed">
              Your information may be transferred to and processed in countries other than your country of residence. We ensure appropriate safeguards are in place to protect your data in accordance with this privacy policy and applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Changes to This Privacy Policy</h2>
            <p className="text-gray-700 leading-relaxed">
              We may update this privacy policy from time to time. We will notify you of any changes by posting the new privacy policy on this page and updating the "Last Updated" date. You are advised to review this privacy policy periodically for any changes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Contact Us</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              If you have questions or concerns about this privacy policy or our data practices, please contact us:
            </p>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700"><strong>Email:</strong> privacy@inboxnuke.com</p>
              <p className="text-gray-700"><strong>Support:</strong> support@inboxnuke.com</p>
              <p className="text-gray-700"><strong>Data Protection Officer:</strong> dpo@inboxnuke.com</p>
            </div>
          </section>

          <section className="border-t pt-6">
            <p className="text-sm text-gray-600 italic">
              By using InboxNuke, you acknowledge that you have read and understood this Privacy Policy and agree to its terms.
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
