import Link from 'next/link'

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gray-800 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center max-w-7xl mx-auto">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-2xl font-bold text-white">
                InboxNuke 💣
              </Link>
              <nav className="hidden md:flex gap-6">
                <Link href="/#features" className="text-white hover:text-teal-400 transition">
                  Features
                </Link>
                <Link href="/pricing" className="text-white hover:text-teal-400 transition">
                  Pricing
                </Link>
                <Link href="/contact" className="text-white hover:text-teal-400 transition">
                  Support
                </Link>
              </nav>
            </div>
            <div className="flex gap-4">
              <Link
                href="/sign-in"
                className="px-6 py-2 text-white hover:text-teal-400 transition font-medium"
              >
                Log In
              </Link>
              <Link
                href="/sign-up"
                className="px-8 py-3 bg-teal-500 text-white rounded-full font-bold hover:bg-teal-600 transition"
              >
                Sign Up For Free
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Pricing Hero */}
      <section className="bg-gray-800 text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Simple Pricing</h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto">
            Start free, upgrade when you need more. No hidden fees, cancel anytime.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-6">
              {/* Free */}
              <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:shadow-xl transition">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Free</h3>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900">$0</span>
                  <span className="text-gray-600 text-lg">/forever</span>
                </div>
                <ul className="space-y-3 mb-8 text-gray-700">
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span><strong>3 unsubscribes per day</strong></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span><strong>1 email account</strong></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span>Unlimited scans</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span>Basic history</span>
                  </li>
                </ul>
                <Link
                  href="/sign-up"
                  className="block w-full text-center px-6 py-3 bg-gray-100 text-gray-900 rounded-full font-bold hover:bg-gray-200 transition"
                >
                  Get Started
                </Link>
              </div>

              {/* Basic Monthly */}
              <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:shadow-xl transition">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Basic</h3>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900">$2.99</span>
                  <span className="text-gray-600 text-lg">/month</span>
                </div>
                <ul className="space-y-3 mb-8 text-gray-700">
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span><strong>50 unsubscribes per day</strong></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span><strong>3 email accounts</strong></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span>Unlimited scans</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span>Full history + CSV export</span>
                  </li>
                </ul>
                <Link
                  href="/sign-up"
                  className="block w-full text-center px-6 py-3 bg-teal-500 text-white rounded-full font-bold hover:bg-teal-600 transition"
                >
                  Start Free Trial
                </Link>
              </div>

              {/* Pro Monthly */}
              <div className="bg-white border-2 border-teal-500 rounded-2xl p-6 shadow-xl transform scale-105">
                <div className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold inline-block mb-4">
                  Most Popular
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Pro</h3>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900">$5.99</span>
                  <span className="text-gray-600 text-lg">/month</span>
                </div>
                <ul className="space-y-3 mb-8 text-gray-700">
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span><strong>Unlimited unsubscribes</strong></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span><strong>Unlimited email accounts</strong></span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span>Unlimited scans</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-3 text-xl">✓</span>
                    <span>Full history + CSV export</span>
                  </li>
                </ul>
                <Link
                  href="/sign-up"
                  className="block w-full text-center px-6 py-3 bg-teal-500 text-white rounded-full font-bold hover:bg-teal-600 transition"
                >
                  Start Free Trial
                </Link>
              </div>

              {/* Yearly Plans */}
              <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:shadow-xl transition">
                <div className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-bold inline-block mb-4">
                  Best Value
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Yearly</h3>
                
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="mb-2">
                    <span className="text-3xl font-bold text-gray-900">$29</span>
                    <span className="text-gray-600 text-base">/year</span>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">Basic Plan</div>
                  <div className="text-xs text-green-600 font-semibold">Save $7/year</div>
                </div>
                
                <div className="mb-6">
                  <div className="mb-2">
                    <span className="text-3xl font-bold text-gray-900">$59</span>
                    <span className="text-gray-600 text-base">/year</span>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">Pro Plan</div>
                  <div className="text-xs text-green-600 font-semibold">Save $13/year</div>
                </div>
                
                <ul className="space-y-2 mb-8 text-gray-700 text-sm">
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-2 text-lg">✓</span>
                    <span>All monthly features</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-teal-500 mr-2 text-lg">✓</span>
                    <span>2 months free</span>
                  </li>
                </ul>
                <Link
                  href="/sign-up"
                  className="block w-full text-center px-6 py-3 bg-teal-500 text-white rounded-full font-bold hover:bg-teal-600 transition"
                >
                  Start Free Trial
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  What are the daily limits?
                </h3>
                <p className="text-gray-600">
                  Free: 3 unsubscribes per day. Basic: 50 per day. Pro: Unlimited. Limits reset at midnight UTC daily.
                </p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Can multiple people share one email account?
                </h3>
                <p className="text-gray-600">
                  No. Each email account can only be connected to one InboxNuke user account. This prevents abuse and ensures fair usage for all users.
                </p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  What's the difference between Basic and Pro?
                </h3>
                <p className="text-gray-600">
                  Basic allows 3 email accounts with 50 unsubscribes per day. Pro allows unlimited email accounts with unlimited daily unsubscribes.
                </p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Can I cancel anytime?
                </h3>
                <p className="text-gray-600">
                  Yes! You can cancel your subscription at any time. No questions asked, no cancellation fees.
                </p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Is there a free trial?
                </h3>
                <p className="text-gray-600">
                  The free plan gives you 20 unsubscribes per week forever. Paid plans include a 7-day free trial with unlimited unsubscribes.
                </p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  How secure is my data?
                </h3>
                <p className="text-gray-600">
                  We never store your emails. All scanning happens in real-time and data is immediately discarded. Your privacy is our priority.
                </p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-gray-600">
                  We accept all major credit cards, debit cards, and digital payment methods through our secure payment processor.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Ready to get started?
            </h2>
            <p className="text-xl text-gray-600 mb-10">
              Start with our free plan and upgrade when you need more
            </p>
            <Link
              href="/sign-up"
              className="inline-block px-12 py-5 bg-teal-500 text-white text-xl rounded-full font-bold hover:bg-teal-600 transition"
            >
              Sign Up For Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-bold text-lg mb-4">InboxNuke</h4>
              <p className="text-gray-400 text-sm">
                Privacy-first email cleanup
              </p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/sign-up" className="text-gray-400 hover:text-white">Get Started</Link></li>
                <li><Link href="/pricing" className="text-gray-400 hover:text-white">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/privacy-policy" className="text-gray-400 hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-gray-400 hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/contact" className="text-gray-400 hover:text-white">Contact Us</Link></li>
                <li><a href="mailto:support@inboxnuke.com" className="text-gray-400 hover:text-white">Email Support</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-400 text-sm">
            <p>&copy; 2026 InboxNuke. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
