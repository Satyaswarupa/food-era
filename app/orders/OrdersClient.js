'use client';

import { useEffect, useState } from 'react';
import OrderProgress from './OrderProgress';
import { getSocket } from '../lib/socketClient';
import OrderNotifier from '../OrderNotifier';

export default function OrdersClient({ userId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();

    const socket = getSocket();
    const refreshOnNew = () => fetchOrders();
    const refreshOnStatus = (payload) => {
      if (payload?.userId === userId) {
        fetchOrders();
      }
    };

    socket.on('order:new', refreshOnNew);
    socket.on('order:status', refreshOnStatus);

    return () => {
      socket.off('order:new', refreshOnNew);
      socket.off('order:status', refreshOnStatus);
    };
  }, [userId]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/order');
      const data = await res.json();
      if (res.ok) {
        setOrders(data);
        setError('');
      } else {
        setError(data.error || 'Failed to fetch orders');
      }
    } catch (err) {
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500 font-medium">Loading your orders...</p>;
  }

  if (error) {
    return <p className="text-red-600 font-medium">{error}</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-8 shadow">
        <p className="text-xl text-gray-600">No order history yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrderNotifier role="user" userId={userId} />
      {orders.map((order) => (
        <div key={order._id} className="bg-white rounded-3xl p-6 shadow">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Order #{order._id.slice(-6)}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <p className="text-xl font-bold text-green-600">₹{order.totalAmount}</p>
          </div>

          <p className="text-sm text-gray-700 mt-3">
            <span className="font-semibold">Mobile:</span> {order.mobile || 'N/A'}
          </p>
          <p className="text-sm text-gray-700 mt-1">
            <span className="font-semibold">Address:</span> {order.address}
          </p>

          <div className="mt-4 space-y-2">
            {order.items.map((item, index) => (
              <div key={`${item.foodId}-${index}`} className="flex justify-between text-sm">
                <p className="text-gray-700">
                  {item.name} x {item.quantity}
                </p>
                <p className="font-medium text-gray-800">₹{item.price * item.quantity}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <OrderProgress status={order.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
