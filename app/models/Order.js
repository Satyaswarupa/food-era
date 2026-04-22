import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true, trim: true },
  userEmail: { type: String, required: true, trim: true },
  items: { type: [orderItemSchema], required: true },
  totalAmount: { type: Number, required: true },
  mobile: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['order_placed', 'order_received', 'order_preparing', 'out_for_delivery', 'delivered'],
    default: 'order_placed'
  },
  createdAt: { type: Date, default: Date.now }
});

if (mongoose.models.Order) {
  delete mongoose.models.Order;
}

export default mongoose.model('Order', orderSchema);
