export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#404040]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h1 className="text-5xl font-bold text-white mb-6">Terms of Service</h1>
        <p className="text-gray-400 mb-12">Last updated: February 15, 2026</p>

        <div className="space-y-8 text-gray-300">
          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p className="leading-relaxed">
              By accessing or using Privacy Remover's services, you agree to be bound by these Terms of Service. 
              If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">2. Description of Service</h2>
            <p className="leading-relaxed mb-4">
              Privacy Remover provides an automated data broker removal service that:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Sends GDPR and CCPA compliant removal requests to data brokers</li>
              <li>Tracks the status of removal requests</li>
              <li>Monitors for data reappearance (Premium plans)</li>
              <li>Provides a dashboard to manage your privacy profile</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">3. User Responsibilities</h2>
            <p className="leading-relaxed mb-4">You agree to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Provide accurate and complete information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Use the service only for lawful purposes</li>
              <li>Not attempt to circumvent any security features</li>
              <li>Not use the service to harm others or violate their rights</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">4. Subscription and Payments</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Billing</h3>
                <p className="leading-relaxed">
                  Paid subscriptions are billed monthly or annually in advance. All fees are non-refundable except as required by law.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Cancellation</h3>
                <p className="leading-relaxed">
                  You may cancel your subscription at any time. Cancellation will take effect at the end of your current billing period.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Price Changes</h3>
                <p className="leading-relaxed">
                  We reserve the right to modify our pricing. We will provide 30 days notice of any price increases.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">5. Service Limitations</h2>
            <p className="leading-relaxed mb-4">
              While we make every effort to remove your data from data brokers, we cannot guarantee:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>That all data brokers will comply with removal requests</li>
              <li>The timeframe for data removal (this varies by broker)</li>
              <li>That your data will not reappear on data broker sites</li>
              <li>Complete removal from all possible data sources</li>
            </ul>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">6. Intellectual Property</h2>
            <p className="leading-relaxed">
              All content, features, and functionality of Privacy Remover are owned by us and are protected by copyright, 
              trademark, and other intellectual property laws. You may not copy, modify, or distribute our content without permission.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">7. Disclaimer of Warranties</h2>
            <p className="leading-relaxed">
              THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. 
              WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">8. Limitation of Liability</h2>
            <p className="leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, 
              SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE SERVICE.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">9. Indemnification</h2>
            <p className="leading-relaxed">
              You agree to indemnify and hold harmless Privacy Remover from any claims, damages, or expenses 
              arising from your use of the service or violation of these terms.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">10. Termination</h2>
            <p className="leading-relaxed">
              We reserve the right to suspend or terminate your account at any time for violation of these terms 
              or for any other reason at our discretion.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">11. Governing Law</h2>
            <p className="leading-relaxed">
              These terms shall be governed by and construed in accordance with the laws of the jurisdiction 
              in which Privacy Remover operates, without regard to conflict of law principles.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">12. Changes to Terms</h2>
            <p className="leading-relaxed">
              We may modify these terms at any time. We will notify users of material changes via email or through the service. 
              Continued use of the service after changes constitutes acceptance of the new terms.
            </p>
          </section>

          <section className="rounded-2xl p-8 border border-zinc-600">
            <h2 className="text-2xl font-bold text-white mb-4">13. Contact Information</h2>
            <p className="leading-relaxed">
              For questions about these Terms of Service, please contact us at:
            </p>
            <p className="mt-4 text-blue-400">legal@privacyremover.com</p>
          </section>
        </div>
      </div>
    </div>
  );
}
