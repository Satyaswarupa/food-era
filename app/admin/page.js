// app/admin/page.js
import { getUser } from '../lib/auth';
import { redirect } from 'next/navigation';
import AdminDashboardClient from './AdminDashboardClient';

export default async function AdminPage() {
  const user = await getUser();
  
  if (!user || user.role !== 'admin') {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <AdminDashboardClient userEmail={user.email} />
    </div>
  );
}