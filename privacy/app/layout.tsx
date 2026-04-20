import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Privacy Remover - Reclaim Your Digital Privacy",
  description: "Automated data broker removal service. Remove your personal information from 860+ data brokers across the US, UK, and EU.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: undefined,
        variables: {
          colorBackground: '#404040',
          colorInputBackground: '#52525b',
          colorInputText: '#ffffff',
          colorText: '#ffffff',
          colorTextSecondary: '#d1d5db',
          colorPrimary: '#3b82f6',
          colorDanger: '#ef4444',
          colorSuccess: '#10b981',
          colorWarning: '#f59e0b',
          colorNeutral: '#71717a',
          borderRadius: '0.5rem',
        },
        elements: {
          card: 'bg-[#404040] shadow-xl border border-zinc-600',
          headerTitle: 'text-white',
          headerSubtitle: 'text-gray-300',
          socialButtonsBlockButton: 'bg-zinc-700 border-zinc-600 text-white hover:bg-zinc-600',
          formButtonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white',
          formFieldInput: 'bg-zinc-700 border-zinc-600 text-white',
          formFieldLabel: 'text-gray-300',
          footerActionLink: 'text-blue-400 hover:text-blue-300',
          identityPreviewText: 'text-white',
          identityPreviewEditButton: 'text-blue-400 hover:text-blue-300',
          formFieldInputShowPasswordButton: 'text-gray-400 hover:text-white',
          otpCodeFieldInput: 'bg-zinc-700 border-zinc-600 text-white',
          formResendCodeLink: 'text-blue-400 hover:text-blue-300',
          dividerLine: 'bg-zinc-600',
          dividerText: 'text-gray-400',
          formFieldSuccessText: 'text-green-400',
          formFieldErrorText: 'text-red-400',
          formFieldHintText: 'text-gray-400',
          identityPreview: 'border-zinc-600',
          profileSectionTitleText: 'text-white',
          profileSectionContent: 'text-gray-300',
          badge: 'bg-blue-600/20 text-blue-400',
          avatarBox: 'border-zinc-600',
        },
      }}
    >
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <header className="border-b border-zinc-700 bg-[#404040]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
              <div className="flex items-center gap-8">
                <Link href="/" className="text-xl font-bold text-white">
                  Privacy Remover
                </Link>
                <nav className="hidden md:flex items-center gap-6">
                  <Link href="/brokers" className="text-gray-300 hover:text-white transition-colors">
                    Brokers
                  </Link>
                  <Link href="/pricing" className="text-gray-300 hover:text-white transition-colors">
                    Pricing
                  </Link>
                  <Link href="/dashboard" className="text-gray-300 hover:text-white transition-colors">
                    Dashboard
                  </Link>
                </nav>
              </div>
              <div className="flex items-center gap-4">
                <SignedOut>
                  <SignInButton mode="modal">
                    <button className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">
                      Sign Up
                    </button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <UserButton afterSignOutUrl="/" />
                </SignedIn>
              </div>
            </div>
          </header>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
