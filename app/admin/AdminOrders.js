'use client';

import { useEffect, useState } from 'react';
import { ORDER_STATUSES, getStatusIndex } from '../lib/orderStatus';
import { getSocket } from '../lib/socketClient';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();

    const socket = getSocket();
    const refreshOrders = () => fetchOrders();
    socket.on('order:new', refreshOrders);
    socket.on('order:status', refreshOrders);

    return () => {
      socket.off('order:new', refreshOrders);
      socket.off('order:status', refreshOrders);
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/order?all=true');
      const data = await res.json();
      if (res.ok) {
        setOrders(data);
        setError('');
      } else {
        setError(data.error || 'Failed to load orders');
      }
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      const res = await fetch(`/api/order/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to update status');
        return;
      }

      const targetOrder = orders.find((order) => order._id === orderId);
      const socket = getSocket();
      socket.emit('order:status', {
        orderId,
        userId: targetOrder?.userId?.toString(),
        status
      });

      await fetchOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <p className="text-gray-500 font-medium">Loading orders...</p>;
  }

  if (error) {
    return <p className="text-red-600 font-medium">{error}</p>;
  }

  if (orders.length === 0) {
    return <p className="text-gray-500">No orders yet.</p>;
  }

  return (
    <div className="space-y-4 max-h-[650px] overflow-auto pr-1 sm:pr-2">
      {orders.map((order) => {
        const currentIndex = getStatusIndex(order.status);

        return (
          <div key={order._id} className="border rounded-2xl p-3 sm:p-4 bg-gray-50">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
              <div>
                <p className="font-bold text-gray-800">Order #{order._id.slice(-6)}</p>
                <p className="text-sm text-gray-700 mt-1">
                  {order.userName || 'Unknown User'} ({order.userEmail || 'No email'})
                </p>
                <p className="text-sm text-gray-500">Mobile: {order.mobile || 'N/A'}</p>
                <p className="text-sm text-gray-700 mt-1">Address: {order.address}</p>
              </div>
              <p className="font-bold text-green-600">₹{order.totalAmount}</p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {order.items.map((item, index) => (
                <div key={`${item.foodId}-${index}`} className="bg-white border rounded-xl px-3 py-2 text-sm">
                  <p className="font-medium text-gray-800">{item.name}</p>
                  <p className="text-gray-600">Qty: {item.quantity}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
              {ORDER_STATUSES.map((statusItem, index) => (
                <button
                  key={statusItem.value}
                  onClick={() => updateStatus(order._id, statusItem.value)}
                  disabled={updatingId === order._id || index < currentIndex}
                  className={`px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition ${
                    order.status === statusItem.value
                      ? 'bg-green-600 text-white'
                      : 'bg-white border hover:bg-gray-100'
                  } disabled:opacity-50`}
                >
                  {statusItem.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
