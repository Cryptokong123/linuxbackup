import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { EmailThreadView } from '@/components/inbox/EmailThreadView';

export default async function EmailThreadPage({
  params,
}: {
  params: { removalRecordId: string };
}) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-[#404040] p-6">
      <div className="max-w-7xl mx-auto">
        <EmailThreadView removalRecordId={params.removalRecordId} />
      </div>
    </div>
  );
}
