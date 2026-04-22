'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import LogoutButton from './LogoutButton';
import FoodCard from './FoodCard';
import { getSocket } from './lib/socketClient';

export default function HomeClient({ user, foods }) {
  const [cart, setCart] = useState([]);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({ mobile: '', address: '' });
  const [toastMessage, setToastMessage] = useState('');
  const router = useRouter();

  const addToCart = (food) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.foodId === food._id);
      if (exists) {
        return prev.map((item) => (
          item.foodId === food._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
      }

      return [
        ...prev,
        { foodId: food._id, name: food.name, price: food.price, quantity: 1 }
      ];
    });
    setToastMessage(`${food.name} added to cart`);
    setTimeout(() => setToastMessage(''), 1500);
  };

  const updateQuantity = (foodId, delta) => {
    setCart((prev) => prev
      .map((item) => (
        item.foodId === foodId
          ? { ...item, quantity: item.quantity + delta }
          : item
      ))
      .filter((item) => item.quantity > 0));
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    [cart]
  );
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const getCartItemQuantity = (foodId) => {
    const cartItem = cart.find((item) => item.foodId === foodId);
    return cartItem ? cartItem.quantity : 0;
  };

  const openCheckout = () => {
    if (cart.length === 0) {
      alert('Please add at least one item to cart.');
      return;
    }
    setShowCheckoutModal(true);
  };

  const handlePlaceOrder = async () => {
    if (!checkoutForm.mobile.trim() || !checkoutForm.address.trim()) {
      alert('Please enter mobile number and address.');
      return;
    }

    try {
      setPlacingOrder(true);
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          mobile: checkoutForm.mobile.trim(),
          address: checkoutForm.address.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to place order');
        return;
      }

      const socket = getSocket();
      socket.emit('order:new', { orderId: data?.order?._id });

      setCart([]);
      setShowCheckoutModal(false);
      setCheckoutForm({ mobile: '', address: '' });
      router.push('/orders');
      router.refresh();
    } catch (error) {
      alert('Something went wrong while placing order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-3xl font-bold">🍔 Food Delivery</h1>
            <p className="text-blue-100 mt-1 text-xs sm:text-sm">Welcome back, {user.email}</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowCart((prev) => !prev)}
              className="relative bg-white text-blue-600 w-10 h-10 rounded-xl text-lg hover:bg-gray-100 transition flex items-center justify-center"
              aria-label="Cart"
              title="Cart"
            >
              🛒
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[10px] leading-4 text-center font-bold">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
            <a
              href="/orders"
              className="bg-white text-blue-600 w-10 h-10 rounded-xl text-lg hover:bg-gray-100 transition flex items-center justify-center"
              aria-label="Orders"
              title="Orders"
            >
              📦
            </a>
            {user.role === 'admin' && (
              <a
                href="/admin"
                className="bg-white text-blue-600 w-10 h-10 rounded-xl text-lg hover:bg-gray-100 transition flex items-center justify-center"
                aria-label="Admin"
                title="Admin"
              >
                👑
              </a>
            )}
            <LogoutButton />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div>
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Our Menu</h2>
            <p className="text-gray-500 text-sm sm:text-base">{foods.length} items</p>
          </div>

          {foods.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl shadow">
              <p className="text-2xl text-gray-400">No food items yet</p>
              <p className="text-gray-500 mt-2">
                {user.role === 'admin'
                  ? 'Go to Admin Panel to add some food items'
                  : "Admin hasn't added any items yet"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6">
              {foods.map((food) => (
                <FoodCard
                  key={food._id}
                  food={food}
                  quantity={getCartItemQuantity(food._id)}
                  onAddToCart={addToCart}
                  onUpdateQuantity={updateQuantity}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-xl shadow-lg text-sm font-medium">
          {toastMessage}
        </div>
      )}

      {showCart && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">🛒 Cart</h3>
              <button
                onClick={() => setShowCart(false)}
                className="w-8 h-8 rounded-full bg-gray-200 text-gray-700"
              >
                ✕
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="text-gray-500">No items added yet.</p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.foodId} className="border rounded-2xl p-3">
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-green-600 font-medium">₹{item.price}</p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.foodId, -1)}
                          className="w-8 h-8 rounded-full bg-gray-200"
                        >
                          -
                        </button>
                        <span className="min-w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.foodId, 1)}
                          className="w-8 h-8 rounded-full bg-gray-200"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 border-t pt-4">
              <p className="text-lg font-bold text-gray-800">Total: ₹{cartTotal}</p>
              <button
                onClick={openCheckout}
                disabled={placingOrder || cart.length === 0}
                className="w-full mt-4 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-2xl font-medium transition"
              >
                {placingOrder ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6">
            <h3 className="text-2xl font-bold text-gray-800">Delivery Details</h3>
            <p className="text-sm text-gray-500 mt-1">Enter mobile number and address</p>

            <div className="mt-5 space-y-4">
              <input
                type="tel"
                placeholder="Mobile number"
                value={checkoutForm.mobile}
                onChange={(e) => setCheckoutForm((prev) => ({ ...prev, mobile: e.target.value }))}
                className="w-full border rounded-2xl px-4 py-3"
              />
              <textarea
                placeholder="Delivery address"
                value={checkoutForm.address}
                onChange={(e) => setCheckoutForm((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full border rounded-2xl px-4 py-3 h-28"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowCheckoutModal(false)}
                disabled={placingOrder}
                className="flex-1 bg-gray-300 text-gray-800 py-3 rounded-2xl font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white py-3 rounded-2xl font-semibold"
              >
                {placingOrder ? 'Placing...' : 'Confirm Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
