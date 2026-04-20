'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Home() {
  const [activeFeature, setActiveFeature] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      // Features section scroll (now includes all 6 cards)
      const featuresSection = document.getElementById('features-scroll')
      if (featuresSection) {
        const rect = featuresSection.getBoundingClientRect()
        const sectionHeight = featuresSection.offsetHeight
        const viewportHeight = window.innerHeight
        
        if (rect.top <= 0 && rect.bottom >= viewportHeight) {
          const scrollProgress = Math.abs(rect.top) / (sectionHeight - viewportHeight)
          const newIndex = Math.min(Math.floor(scrollProgress * 6), 5)
          setActiveFeature(newIndex)
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  const features = [
    {
      title: 'Privacy First',
      description: 'Zero email storage. All scanning happens in real-time and emails are immediately discarded.',
    },
    {
      title: 'Lightning Fast',
      description: 'Unsubscribe from hundreds of senders in seconds with our intelligent mass-unsubscribe feature.',
    },
    {
      title: 'Multi-Provider',
      description: 'Works with Gmail, Outlook, Yahoo, iCloud, and any IMAP-compatible email service.',
    },
    {
      title: 'Connect Your Email',
      description: 'Securely connect Gmail, Outlook, Yahoo, or any IMAP email account in seconds.',
    },
    {
      title: 'See Your Subscriptions',
      description: 'We scan your inbox and show you all your email subscriptions in one place.',
    },
    {
      title: 'Unsubscribe Instantly',
      description: 'Unsubscribe from hundreds of senders with a single click. Done in seconds.',
    },
  ]

  return (
    <main className="min-h-screen bg-white">
      {/* Header - Fixed */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-800/95 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center max-w-7xl mx-auto">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-2xl font-bold text-white">
                InboxNuke 💣
              </Link>
              <nav className="hidden md:flex gap-6">
                <Link href="#features" className="text-white hover:text-teal-400 transition">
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

      {/* Full-Screen Hero Section */}
      <section className="min-h-screen bg-gray-800 text-white flex items-center justify-center relative">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight">
              Unsubscribe from emails, instantly.
            </h1>
            <p className="text-2xl md:text-3xl text-gray-300 mb-12 leading-relaxed max-w-3xl mx-auto">
              Stop those annoying emails from cluttering your inbox. Regain control of your email with one simple click.
            </p>
            
            <Link
              href="/sign-up"
              className="inline-block px-12 py-5 bg-teal-500 text-white text-xl rounded-full font-bold hover:bg-teal-600 transition transform hover:scale-105"
            >
              Sign Up For Free
            </Link>
            
            <p className="text-gray-400 mt-8 text-lg">
              Free tier: 3 unsubscribes/day, 1 email account • No credit card required
            </p>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-gray-400" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
            <path d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
          </svg>
        </div>
      </section>

      {/* Scroll-Based Feature Cards - Now includes all 6 cards */}
      <section id="features-scroll" className="h-[600vh] relative">
        <div className="sticky top-0 h-screen flex items-center justify-center bg-white">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 flex items-center justify-center transition-all duration-1000 ease-out ${
                    activeFeature === index
                      ? 'opacity-100 scale-100'
                      : activeFeature > index
                      ? 'opacity-0 scale-95 -translate-y-12'
                      : 'opacity-0 scale-95 translate-y-12'
                  }`}
                >
                  <div className="text-center px-8">
                    <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                      {feature.title}
                    </h2>
                    <p className="text-2xl md:text-3xl text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
              
              {/* Progress indicators */}
              <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex gap-3">
                {features.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      activeFeature === index
                        ? 'w-12 bg-teal-500'
                        : 'w-2 bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Email Providers with Logos */}
      <section className="bg-teal-500 py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-12">
              InboxNuke Supports Major Email Providers
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center">
              {/* Gmail Logo */}
              <div className="flex justify-center">
                <svg className="h-12 w-auto" viewBox="0 0 256 193" fill="none">
                  <path d="M58.182 192.05V93.14L27.507 65.077L0 49.504v125.091c0 9.658 7.825 17.455 17.455 17.455h40.727Z" fill="#4285F4"/>
                  <path d="M197.818 192.05h40.727c9.659 0 17.455-7.826 17.455-17.455V49.504l-31.274 17.837-27.508 25.79v99.919Z" fill="#34A853"/>
                  <path d="m58.182 93.14-4.174-38.647L27.507 65.077 0 49.504l128-80.727L256 49.504l-27.507 15.573-26.501-10.584-4.174 38.647L128 113.45 58.182 93.14Z" fill="#FBBC04"/>
                  <path d="M197.818 93.14V54.493L256 49.504V26.181C256 16.523 245.456 10.52 237.565 15.36L128 80.727 18.435 15.36C10.544 10.52 0 16.523 0 26.18v23.324l58.182 4.989v38.647L128 113.45l69.818-20.31Z" fill="#EA4335"/>
                </svg>
              </div>

              {/* Outlook Logo */}
              <div className="flex justify-center">
                <svg className="h-12 w-auto" viewBox="0 0 256 256" fill="none">
                  <path d="M0 36.571v182.858L146.286 256V0L0 36.571Z" fill="#0364B8"/>
                  <path d="M146.286 0v256L256 219.429V36.571L146.286 0Z" fill="#0078D4"/>
                  <path d="M146.286 64v128h109.714V64H146.286Z" fill="#28A8EA"/>
                  <path d="M109.714 64H36.571v128h73.143c17.673 0 32-14.327 32-32v-64c0-17.673-14.327-32-32-32Z" fill="#0078D4"/>
                  <path d="M109.714 80c-8.837 0-16 7.163-16 16v64c0 8.837 7.163 16 16 16s16-7.163 16-16V96c0-8.837-7.163-16-16-16Z" fill="#0364B8"/>
                  <path d="M73.143 112c-8.837 0-16 7.163-16 16s7.163 16 16 16 16-7.163 16-16-7.163-16-16-16Z" fill="white"/>
                </svg>
              </div>

              {/* Yahoo Logo */}
              <div className="flex justify-center">
                <svg className="h-12 w-auto" viewBox="0 0 256 256" fill="none">
                  <circle cx="128" cy="128" r="128" fill="#6001D2"/>
                  <path d="M128 48L96 128h32l-32 80 64-96h-32l32-64Z" fill="white"/>
                </svg>
              </div>

              {/* iCloud Logo */}
              <div className="flex justify-center">
                <svg className="h-12 w-auto" viewBox="0 0 256 256" fill="none">
                  <path d="M200.727 109.091c-1.454-30.545-26.181-54.91-56.727-54.91-20.363 0-38.182 10.91-48 27.273-4.364-1.455-8.727-2.182-13.091-2.182-23.273 0-42.182 18.909-42.182 42.182 0 1.454 0 2.909.364 4.363C17.455 131.636 0 152.727 0 178.182c0 29.09 23.636 52.727 52.727 52.727h145.455c29.09 0 52.727-23.636 52.727-52.727 0-27.636-21.091-50.182-48-52.364-.364-.363-.727-.363-1.091-.727h-1.091Z" fill="white"/>
                </svg>
              </div>

              {/* AOL Logo */}
              <div className="flex justify-center">
                <svg className="h-12 w-auto" viewBox="0 0 256 256" fill="none">
                  <rect width="256" height="256" rx="32" fill="white"/>
                  <path d="M64 80h32l32 96h-24l-6-20H70l-6 20H40l24-96Zm8 56h16l-8-32-8 32ZM144 80c17.673 0 32 14.327 32 32v32c0 17.673-14.327 32-32 32s-32-14.327-32-32v-32c0-17.673 14.327-32 32-32Zm0 20c-6.627 0-12 5.373-12 12v32c0 6.627 5.373 12 12 12s12-5.373 12-12v-32c0-6.627-5.373-12-12-12ZM192 80h20v76h20v20h-40V80Z" fill="#000091"/>
                </svg>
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
              Ready to clean your inbox?
            </h2>
            <p className="text-xl text-gray-600 mb-10">
              Join thousands who have already taken back control of their email
            </p>
            <Link
              href="/sign-up"
              className="inline-block px-12 py-5 bg-teal-500 text-white text-xl rounded-full font-bold hover:bg-teal-600 transition"
            >
              Get Started Free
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
                <li><Link href="/sign-in" className="text-gray-400 hover:text-white">Sign In</Link></li>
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
