import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '../../lib/db';
import Order from '../../models/Order';
import User from '../../models/User';

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function GET(request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = new URL(request.url);
    const wantsAll = searchParams.get('all') === 'true';

    const query = authUser.role === 'admin' && wantsAll
      ? {}
      : { userId: authUser.userId };

    const orders = await Order.find(query).sort({ createdAt: -1 });
    return NextResponse.json(orders);
  } catch (error) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await request.json();
    const { items, address } = payload;
    const mobile = payload.mobile || payload.mobileNo || payload.phone;
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Order must include at least one item' }, { status: 400 });
    }

    if (!address?.trim()) {
      return NextResponse.json({ error: 'Address is required' }, { status: 400 });
    }
    if (!mobile?.trim()) {
      return NextResponse.json({ error: 'Mobile number is required' }, { status: 400 });
    }

    const normalizedItems = items.map((item) => ({
      foodId: item.foodId,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity)
    }));

    const hasInvalidItem = normalizedItems.some((item) => (
      !item.foodId || !item.name || item.price <= 0 || item.quantity < 1
    ));
    if (hasInvalidItem) {
      return NextResponse.json({ error: 'Invalid order items' }, { status: 400 });
    }

    const totalAmount = normalizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    await dbConnect();
    const user = await User.findById(authUser.userId).select('name email');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const order = await Order.create({
      userId: authUser.userId,
      userName: user.name,
      userEmail: user.email,
      items: normalizedItems,
      totalAmount,
      mobile: mobile.trim(),
      address: address.trim(),
      status: 'order_placed'
    });

    return NextResponse.json({ message: 'Order placed successfully', order }, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}
