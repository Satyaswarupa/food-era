'use client';

import { useState } from 'react';
import AddFoodForm from './AddFoodForm';
import FoodList from './FoodList';
import AdminOrders from './AdminOrders';
import OrderNotifier from '../OrderNotifier';

export default function AdminDashboardClient({ userEmail }) {
  const [activeView, setActiveView] = useState('orders');

  return (
    <div className="max-w-6xl mx-auto">
      <OrderNotifier role="admin" />
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6 mb-6">
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-2">👑 Admin Dashboard</h1>
        <p className="text-gray-600 text-sm sm:text-base">Welcome, {userEmail}</p>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <a
            href="/"
            className="bg-blue-50 text-blue-700 rounded-xl py-2 text-sm font-medium text-center"
          >
            🏠 Home
          </a>
          <button
            onClick={() => setActiveView('orders')}
            className={`rounded-xl py-2 text-sm font-medium ${
              activeView === 'orders'
                ? 'bg-purple-600 text-white'
                : 'bg-purple-50 text-purple-700'
            }`}
          >
            📦 View Orders
          </button>
          <button
            onClick={() => setActiveView('items')}
            className={`rounded-xl py-2 text-sm font-medium ${
              activeView === 'items'
                ? 'bg-green-600 text-white'
                : 'bg-green-50 text-green-700'
            }`}
          >
            📋 Item List
          </button>
          <button
            onClick={() => setActiveView('add')}
            className={`rounded-xl py-2 text-sm font-medium ${
              activeView === 'add'
                ? 'bg-orange-600 text-white'
                : 'bg-orange-50 text-orange-700'
            }`}
          >
            ➕ Add Item
          </button>
        </div>
      </div>

      {activeView === 'orders' && (
        <div className="bg-white rounded-3xl shadow-xl p-5 sm:p-8 mt-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-semibold">🛵 View Orders</h2>
            <p className="text-xs sm:text-sm text-gray-500">Use status buttons to update orders</p>
          </div>
          <AdminOrders />
        </div>
      )}

      {activeView === 'items' && (
        <div className="bg-white rounded-3xl shadow-xl p-5 sm:p-8 mt-6">
          <h2 className="text-xl sm:text-2xl font-semibold mb-5">📋 Item List</h2>
          <FoodList />
        </div>
      )}

      {activeView === 'add' && (
        <div className="bg-white rounded-3xl shadow-xl p-5 sm:p-8 mt-6">
          <h2 className="text-xl sm:text-2xl font-semibold mb-5">➕ Add New Food Item</h2>
          <AddFoodForm />
        </div>
      )}
    </div>
  );
}
