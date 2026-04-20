import Link from 'next/link';

export default function PricingPage() {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for getting started',
      features: [
        'View all 860+ data brokers',
        'Access to email templates',
        'Manual removal instructions',
        'Privacy profile creation',
        'Basic dashboard access',
      ],
      cta: 'Get Started',
      href: '/sign-up',
      popular: false,
    },
    {
      name: 'Basic',
      price: '$9.99',
      period: 'per month',
      description: 'Automated removal for individuals',
      features: [
        'Everything in Free',
        '100 automated removals/year',
        'GDPR & CCPA compliant requests',
        'Email tracking & monitoring',
        'Removal status dashboard',
        'Priority email support',
      ],
      cta: 'Start Free Trial',
      href: '/sign-up',
      popular: true,
    },
    {
      name: 'Premium',
      price: '$24.99',
      period: 'per month',
      description: 'Complete privacy protection',
      features: [
        'Everything in Basic',
        'Unlimited automated removals',
        'Quarterly re-scans',
        'Advanced monitoring',
        'Removal verification',
        'Priority support (24/7)',
        'Family plan (up to 5 members)',
      ],
      cta: 'Start Free Trial',
      href: '/sign-up',
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#404040]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-6">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Start free and upgrade as you need. All plans include access to our complete database of 860+ data brokers.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`relative rounded-lg p-8 ${
                plan.popular ? 'border-2 border-blue-500 shadow-lg' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-0 right-0 flex justify-center">
                  <span className="px-4 py-1 bg-blue-600 text-white text-sm font-medium rounded-full">
                    MOST POPULAR
                  </span>
                </div>
              )}
              
              <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
              <p className="text-gray-300 mb-6">{plan.description}</p>
              
              <div className="mb-6">
                <span className="text-5xl font-bold text-white">{plan.price}</span>
                <span className="text-gray-300 ml-2">/{plan.period}</span>
              </div>

              <Link
                href={plan.href}
                className={`block w-full py-3 px-6 rounded-lg font-medium text-center transition-colors mb-8 ${
                  plan.popular
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-zinc-700 text-white hover:bg-zinc-600'
                }`}
              >
                {plan.cta}
              </Link>

              <ul className="space-y-4">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-3">
                    <span className="text-green-600 mt-1">✓</span>
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Enterprise */}
        <div className="rounded-lg p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-4">
                Enterprise Solutions
              </h2>
              <p className="text-gray-300 text-lg mb-6">
                Custom solutions for organizations, law firms, and businesses requiring bulk data removal services.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  'Unlimited user accounts',
                  'Custom API access',
                  'Dedicated account manager',
                  'SLA guarantees',
                  'Custom integrations',
                  'White-label options',
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-300">
                    <span className="text-blue-600">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-center md:text-right">
              <div className="text-5xl font-bold text-white mb-4">Custom</div>
              <p className="text-gray-300 mb-8">Contact us for pricing</p>
              <Link
                href="/sign-up"
                className="inline-block px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20">
          <h2 className="text-4xl font-bold text-white text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                q: 'How does the free plan work?',
                a: 'The free plan gives you access to view all data brokers and manual removal instructions. You can create a privacy profile and see which brokers have your data.',
              },
              {
                q: 'What are automated removals?',
                a: 'We automatically send GDPR/CCPA compliant removal requests to data brokers on your behalf, track responses, and handle follow-ups.',
              },
              {
                q: 'Can I cancel anytime?',
                a: 'Yes! All paid plans can be canceled at any time. You\'ll retain access until the end of your billing period.',
              },
              {
                q: 'What regions do you cover?',
                a: 'We cover 860+ data brokers across the United States, European Union, and United Kingdom with GDPR and CCPA compliant requests.',
              },
            ].map((faq, i) => (
              <div key={i} className="rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-3">{faq.q}</h3>
                <p className="text-gray-300">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
