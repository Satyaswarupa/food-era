// app/page.js
import { getUser } from './lib/auth';
import { redirect } from 'next/navigation';
import LogoutButton from './LogoutButton';
import FoodCard from './FoodCard';

async function getFoods() {
  try {
    const res = await fetch('http://localhost:3000/api/food', {
      cache: 'no-store',
      next: { revalidate: 0 }
    });

    if (!res.ok) {
      console.error('Failed to fetch foods');
      return [];
    }

    return await res.json();
  } catch (error) {
    console.error('Error fetching foods:', error);
    return [];
  }
}

export default async function Home() {
  const user = await getUser();

  if (!user) {
    redirect('/login');
  }

  const foods = await getFoods();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8 shadow-lg">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold">Food Delivery</h1>
            <p className="text-blue-100 mt-1">Welcome back, {user.email}</p>
          </div>

          <div className="flex items-center gap-4">
            {user.role === 'admin' && (
              <a
                href="/admin"
                className="bg-white text-blue-600 px-6 py-3 rounded-2xl font-semibold hover:bg-gray-100 transition"
              >
                👑 Admin Panel
              </a>
            )}
            <LogoutButton />
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Our Menu</h2>
          <p className="text-gray-500">{foods.length} items available</p>
        </div>

        {foods.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow">
            <p className="text-2xl text-gray-400">No food items yet</p>
            <p className="text-gray-500 mt-2">
              {user.role === 'admin' 
                ? "Go to Admin Panel to add some food items" 
                : "Admin hasn't added any items yet"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {foods.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}