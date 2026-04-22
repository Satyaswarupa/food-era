// app/FoodCard.js
'use client';

export default function FoodCard({ food, quantity, onAddToCart, onUpdateQuantity }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition">
      <img
        src={food.image}
        alt={food.name}
        className="w-full h-28 sm:h-40 object-cover"
      />
      <div className="p-3 sm:p-4">
        <h3 className="text-base sm:text-xl font-semibold text-gray-800 line-clamp-1">{food.name}</h3>
        <p className="text-gray-600 mt-1 text-xs sm:text-sm line-clamp-2">{food.description}</p>
        
        <div className="mt-3 sm:mt-4 flex items-center justify-between gap-2">
          <p className="text-lg sm:text-2xl font-bold text-green-600">₹{food.price}</p>
          {quantity > 0 ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateQuantity(food._id, -1)}
                className="w-8 h-8 rounded-full bg-gray-200 text-sm font-bold"
              >
                -
              </button>
              <span className="min-w-5 text-center text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => onUpdateQuantity(food._id, 1)}
                className="w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAddToCart(food)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition"
            >
              <span className="mr-1">🛒</span>Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}