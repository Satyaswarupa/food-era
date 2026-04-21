// app/admin/page.js
import { getUser } from '../lib/auth';
import { redirect } from 'next/navigation';
import AddFoodForm from './AddFoodForm';
import FoodList from './FoodList';     // ← This import was missing

export default async function AdminPage() {
  const user = await getUser();
  
  if (!user || user.role !== 'admin') {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600 mb-8">Welcome, {user.email}</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add New Food */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-semibold mb-6">➕ Add New Food Item</h2>
            <AddFoodForm />
          </div>

          {/* Manage Food Items */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-semibold mb-6">📋 Manage Food Items</h2>
            <FoodList />
          </div>
        </div>
      </div>
    </div>
  );
}