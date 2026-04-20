import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { InboxView } from '@/components/inbox/InboxView';

export default async function InboxPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Inbox</h1>
          <p className="text-gray-300">Monitor broker responses to your removal requests</p>
        </div>
        
        {/* Main Content */}
        <InboxView />
      </div>
    </div>
  );
}
