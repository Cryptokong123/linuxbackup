import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex h-screen bg-[#404040]">
          <Sidebar />
          
          {/* Main Content Area with Footer */}
          <div className="flex-1 flex flex-col">
            <main className="flex-1 overflow-y-auto bg-[#404040]">
              {children}
            </main>
            <DashboardFooter />
          </div>
        </div>
      </body>
    </html>
  );
}
