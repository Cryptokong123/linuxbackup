import Link from "next/link";
import { Shield } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <Shield className="text-gold mx-auto mb-4" size={48} />
        <h1 className="font-display text-4xl font-bold text-gold mb-2">Armory Not Found</h1>
        <p className="text-gray-400 mb-6">This armory doesn&apos;t exist yet.</p>
        <Link href="/register" className="btn-gold">Build Your Own Armory</Link>
      </div>
    </div>
  );
}
