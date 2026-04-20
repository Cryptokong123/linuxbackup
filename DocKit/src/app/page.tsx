import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-primary-600">Your Docs</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-700 hover:text-primary-600 transition-colors">Features</a>
              <a href="#pricing" className="text-gray-700 hover:text-primary-600 transition-colors">Pricing</a>
              <a href="#comparison" className="text-gray-700 hover:text-primary-600 transition-colors">Compare</a>
              <Link href="/app/login" className="text-gray-700 hover:text-primary-600 transition-colors">
                Sign In
              </Link>
              <Link
                href="/app"
                className="px-6 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-primary-500 to-purple-600">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Documentation that
              <span className="text-white/90"> scales with your team</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-10 leading-relaxed">
              A modern knowledge base built for teams who value clarity, collaboration, and speed. 
              All the power you need, without the complexity.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                href="/app"
                className="px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold text-lg hover:bg-white/90 transition-all shadow-lg hover:shadow-xl"
              >
                Start Free Trial
              </Link>
              <Link
                href="#pricing"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-lg font-semibold text-lg hover:bg-white/20 transition-all"
              >
                View Pricing
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/80">
              Free forever for small teams • No credit card required
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Everything you need to document better
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Powerful features that help your team create, organize, and share knowledge effortlessly.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              title="Real-time Collaboration"
              description="Work together seamlessly with live editing, comments, and instant updates across your team."
            />
            <FeatureCard
              title="Powerful Search"
              description="Find anything instantly with full-text search that understands context and relevance."
            />
            <FeatureCard
              title="Rich Editor"
              description="Beautiful markdown editor with slash commands, tables, code blocks, and media embeds."
            />
            <FeatureCard
              title="Version History"
              description="Never lose work with automatic versioning and the ability to restore any previous version."
            />
            <FeatureCard
              title="Permissions & Security"
              description="Granular access controls, SSO, and enterprise-grade security to keep your docs safe."
            />
            <FeatureCard
              title="GitHub Integration"
              description="Sync with GitHub repositories, embed code, and keep technical docs up to date."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-gray-600">
              Start free, scale as you grow. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            <PricingCard
              name="Free"
              price="$0"
              description="Perfect for small teams getting started"
              features={[
                "Up to 5 users",
                "100 documents",
                "1 GB storage",
                "Basic search",
                "Community support"
              ]}
            />
            <PricingCard
              name="Plus"
              price="$4.99"
              period="/mo + $3/user"
              description="For growing teams"
              features={[
                "Unlimited users",
                "Unlimited documents",
                "10 GB storage",
                "Advanced search",
                "Priority support",
                "Custom branding"
              ]}
              popular
            />
            <PricingCard
              name="Pro"
              price="$9.99"
              period="/mo + $3/user"
              description="For professional teams"
              features={[
                "Everything in Plus",
                "50 GB storage",
                "GitHub sync",
                "Custom domains",
                "Analytics",
                "API access"
              ]}
            />
            <PricingCard
              name="Enterprise"
              price="Custom"
              description="For large organizations"
              features={[
                "Everything in Pro",
                "Unlimited storage",
                "SSO & SAML",
                "Advanced security",
                "Dedicated support",
                "SLA guarantee"
              ]}
            />
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section id="comparison" className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How we compare
            </h2>
            <p className="text-xl text-gray-600">
              Get more features for less money
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">Feature</th>
                  <th className="text-center py-4 px-6 font-semibold text-primary-600 bg-primary-50">Your Docs</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-600">GitBook</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-600">Notion</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-600">Confluence</th>
                </tr>
              </thead>
              <tbody>
                <ComparisonRow
                  feature="Free Plan"
                  yourDocs="Up to 5 users"
                  competitor1="No"
                  competitor2="Limited"
                  competitor3="No"
                />
                <ComparisonRow
                  feature="Starting Price (Paid)"
                  yourDocs="$4.99/mo"
                  competitor1="$6.70/user"
                  competitor2="$8/user"
                  competitor3="$5.75/user"
                />
                <ComparisonRow
                  feature="Real-time Collaboration"
                  yourDocs={true}
                  competitor1={true}
                  competitor2={true}
                  competitor3={true}
                />
                <ComparisonRow
                  feature="GitHub Integration"
                  yourDocs={true}
                  competitor1={true}
                  competitor2={false}
                  competitor3={false}
                />
                <ComparisonRow
                  feature="Custom Domains"
                  yourDocs="Pro plan"
                  competitor1="Yes"
                  competitor2="No"
                  competitor3="No"
                />
                <ComparisonRow
                  feature="API Access"
                  yourDocs="Pro plan"
                  competitor1="Yes"
                  competitor2="Yes"
                  competitor3="Yes"
                />
                <ComparisonRow
                  feature="Unlimited Documents"
                  yourDocs="Plus plan"
                  competitor1="Yes"
                  competitor2="Yes"
                  competitor3="Yes"
                />
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to get started?
          </h2>
          <p className="text-xl text-white/90 mb-10">
            Join teams who are already documenting better with Your Docs
          </p>
          <Link
            href="/app"
            className="inline-block px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold text-lg hover:shadow-2xl transition-all"
          >
            Start Free Trial
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white font-bold text-lg mb-4">Your Docs</h3>
              <p className="text-sm">
                Modern documentation for modern teams.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#comparison" className="hover:text-white transition-colors">Compare</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 Your Docs. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="p-6 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-md transition-all">
      <h3 className="text-xl font-semibold mb-3 text-gray-900">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

function PricingCard({
  name,
  price,
  period,
  description,
  features,
  popular,
}: {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  popular?: boolean;
}) {
  return (
    <div
      className={`relative p-8 rounded-xl border-2 ${
        popular
          ? "border-primary-600 shadow-xl scale-105"
          : "border-gray-200 hover:border-primary-300"
      } transition-all bg-white`}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-600 text-white text-sm font-semibold rounded-full">
          Most Popular
        </div>
      )}
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{name}</h3>
        <div className="mb-2">
          <span className="text-4xl font-bold text-gray-900">{price}</span>
          {period && <span className="text-gray-600">{period}</span>}
        </div>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <ul className="space-y-3 mb-8">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
            <svg className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>
      <Link
        href="/app"
        className={`block w-full py-3 px-4 rounded-lg font-semibold text-center transition-colors ${
          popular
            ? "bg-primary-600 text-white hover:bg-primary-700"
            : "bg-gray-100 text-gray-900 hover:bg-gray-200"
        }`}
      >
        Get Started
      </Link>
    </div>
  );
}

function ComparisonRow({
  feature,
  yourDocs,
  competitor1,
  competitor2,
  competitor3,
}: {
  feature: string;
  yourDocs: boolean | string;
  competitor1: boolean | string;
  competitor2: boolean | string;
  competitor3: boolean | string;
}) {
  const renderCell = (value: boolean | string, highlight?: boolean) => {
    if (typeof value === "boolean") {
      return value ? (
        <svg className={`w-6 h-6 mx-auto ${highlight ? "text-primary-600" : "text-green-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-6 h-6 text-gray-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
    }
    return <span className={highlight ? "font-semibold text-primary-600" : ""}>{value}</span>;
  };

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-6 font-medium text-gray-900">{feature}</td>
      <td className="py-4 px-6 text-center bg-primary-50">{renderCell(yourDocs, true)}</td>
      <td className="py-4 px-6 text-center text-gray-600">{renderCell(competitor1)}</td>
      <td className="py-4 px-6 text-center text-gray-600">{renderCell(competitor2)}</td>
      <td className="py-4 px-6 text-center text-gray-600">{renderCell(competitor3)}</td>
    </tr>
  );
}
