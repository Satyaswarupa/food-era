// app/FoodCard.js
export default function FoodCard({ food }) {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition">
      <img
        src={food.image}
        alt={food.name}
        className="w-full h-56 object-cover"
      />
      <div className="p-6">
        <h3 className="text-2xl font-semibold text-gray-800">{food.name}</h3>
        <p className="text-gray-600 mt-2 line-clamp-2">{food.description}</p>
        
        <div className="mt-6 flex items-center justify-between">
          <p className="text-3xl font-bold text-green-600">₹{food.price}</p>
          <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-medium transition">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}