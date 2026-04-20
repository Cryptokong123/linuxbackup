export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#404040]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h1 className="text-5xl font-bold text-white mb-6">Privacy Policy</h1>
        <p className="text-gray-400 mb-12">Last updated: February 15, 2026</p>

        <div className="space-y-8 text-gray-300">
          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
            <p className="leading-relaxed">
              Privacy Remover ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our data broker removal service.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Personal Information</h3>
                <p className="leading-relaxed">
                  We collect personal information that you voluntarily provide to us when you create a privacy profile, including:
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                  <li>Name (first, middle, last)</li>
                  <li>Date of birth</li>
                  <li>Email address</li>
                  <li>Phone number</li>
                  <li>Current and previous addresses</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Account Information</h3>
                <p className="leading-relaxed">
                  When you create an account, we collect your email address and authentication information through our third-party provider, Clerk.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Information</h2>
            <p className="leading-relaxed mb-4">We use your information to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Send data removal requests to data brokers on your behalf</li>
              <li>Track the status of removal requests</li>
              <li>Provide customer support</li>
              <li>Process payments and manage subscriptions</li>
              <li>Send service-related notifications</li>
              <li>Improve our services</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Security</h2>
            <p className="leading-relaxed mb-4">
              We implement industry-standard security measures to protect your personal information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>AES-256-GCM encryption for all personal data at rest</li>
              <li>TLS/SSL encryption for data in transit</li>
              <li>Regular security audits and updates</li>
              <li>Limited access to personal data by authorized personnel only</li>
              <li>Secure data centers with physical security measures</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">5. Data Sharing</h2>
            <p className="leading-relaxed mb-4">
              We do not sell your personal information. We only share your information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>With data brokers when sending removal requests (as necessary for the service)</li>
              <li>With service providers who assist in operating our platform (e.g., Clerk for authentication, Stripe for payments)</li>
              <li>When required by law or to protect our legal rights</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">6. Your Rights</h2>
            <p className="leading-relaxed mb-4">
              Depending on your location, you may have the following rights:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to processing of your data</li>
              <li>Export your data</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">7. Data Retention</h2>
            <p className="leading-relaxed">
              We retain your personal information for as long as your account is active or as needed to provide services. 
              If you delete your account, we will delete your personal information within 30 days, except where we are required to retain it by law.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">8. Cookies and Tracking</h2>
            <p className="leading-relaxed">
              We use essential cookies for authentication and session management. We do not use tracking cookies or third-party analytics that collect personal information.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">9. Children's Privacy</h2>
            <p className="leading-relaxed">
              Our service is not intended for individuals under 18 years of age. We do not knowingly collect personal information from children.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">10. Changes to This Policy</h2>
            <p className="leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">11. Contact Us</h2>
            <p className="leading-relaxed">
              If you have questions about this Privacy Policy or our privacy practices, please contact us at:
            </p>
            <p className="mt-4 text-blue-400">privacy@privacyremover.com</p>
          </section>
        </div>
      </div>
    </div>
  );
}
