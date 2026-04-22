import { redirect } from 'next/navigation';
import { getUser } from '../lib/auth';
import OrdersClient from './OrdersClient';

export default async function OrdersPage() {
  const user = await getUser();
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Order History</h1>
            <p className="text-gray-600 mt-1">Track all your placed orders</p>
          </div>
          <a
            href="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-blue-700 transition"
          >
            Back to Menu
          </a>
        </div>

        <OrdersClient userId={user.userId} />
      </div>
    </div>
  );
}
