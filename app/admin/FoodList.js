// app/admin/FoodList.js
'use client';

import { useState, useEffect } from 'react';

export default function FoodList() {
  const [foods, setFoods] = useState([]);
  const [editingFood, setEditingFood] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFoods();
  }, []);

  const fetchFoods = async () => {
    try {
      const res = await fetch('/api/food?all=true');
      if (res.ok) {
        const data = await res.json();
        setFoods(data);
      }
    } catch (error) {
      console.error("Failed to fetch foods", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      const res = await fetch('/api/food', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id, 
          isActive: !currentStatus 
        })
      });

      if (res.ok) {
        fetchFoods(); // Refresh list after toggle
      } else {
        alert("Failed to update status");
      }
    } catch (error) {
      console.error(error);
      alert("Error updating status");
    }
  };

  const startEdit = (food) => {
    setEditingFood(food);
    setForm({ ...food });
  };

  const saveEdit = async () => {
    try {
      const res = await fetch('/api/food', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingFood._id,
          name: form.name,
          description: form.description,
          price: form.price,
          image: form.image,
        })
      });

      if (res.ok) {
        setEditingFood(null);
        fetchFoods();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-4 max-h-[650px] overflow-auto pr-2">
      {loading && <p className="text-gray-500 font-medium">Loading food items...</p>}
      {foods.map(food => (
        <div key={food._id} className="bg-white border rounded-2xl p-4">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <img src={food.image} alt={food.name} className="w-full sm:w-24 h-32 sm:h-24 object-cover rounded-2xl" />

            <div className="flex-1">
              <h3 className="font-semibold text-lg sm:text-xl">{food.name}</h3>
              <p className="text-gray-600 text-sm mt-1 line-clamp-2">{food.description}</p>
              <p className="text-xl sm:text-2xl font-bold text-green-600 mt-2">₹{food.price}</p>
            </div>

            <div className="flex sm:flex-col items-start sm:items-end gap-3 w-full sm:w-auto">
              {/* Toggle Switch */}
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={food.isActive}
                  onChange={() => toggleActive(food._id, food.isActive)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-300 rounded-full peer peer-checked:bg-green-600 peer-focus:ring-4 peer-focus:ring-blue-300 transition"></div>
                <div className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full peer-checked:translate-x-7 transition"></div>
                <span className="ml-2 text-xs sm:text-sm font-medium">
                  {food.isActive ? '✅ Active' : '❌ Disabled'}
                </span>
              </label>

              <button
                onClick={() => startEdit(food)}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700"
              >
                ✏️ Edit
              </button>
            </div>
          </div>

          {/* Edit Form */}
          {editingFood?._id === food._id && (
            <div className="mt-6 p-6 bg-gray-50 rounded-2xl space-y-4">
              {/* ... same edit form as before ... */}
              <input type="text" value={form.name || ''} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 border rounded-2xl" />
              <textarea value={form.description || ''} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full px-4 py-3 border rounded-2xl h-24" />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" value={form.price || ''} onChange={(e) => setForm({...form, price: e.target.value})} className="px-4 py-3 border rounded-2xl" />
                <input type="text" value={form.image || ''} onChange={(e) => setForm({...form, image: e.target.value})} className="px-4 py-3 border rounded-2xl" />
              </div>
              <div className="flex gap-3">
                <button onClick={saveEdit} className="flex-1 bg-green-600 text-white py-3 rounded-2xl">Save</button>
                <button onClick={() => setEditingFood(null)} className="flex-1 bg-gray-500 text-white py-3 rounded-2xl">Cancel</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}