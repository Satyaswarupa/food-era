import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '../../../lib/db';
import Order from '../../../models/Order';
import { ORDER_STATUSES, getStatusIndex } from '../../../lib/orderStatus';

export async function PATCH(request, { params }) {
  try {
    const resolvedParams = await params;
    const orderId = resolvedParams?.id;
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Admin only' }, { status: 403 });
    }

    const { status } = await request.json();
    const statusValues = ORDER_STATUSES.map((item) => item.value);
    if (!statusValues.includes(status)) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
    }

    await dbConnect();
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (getStatusIndex(status) < getStatusIndex(order.status)) {
      return NextResponse.json(
        { error: 'Cannot move order to a previous status' },
        { status: 400 }
      );
    }

    order.status = status;
    await order.save();

    return NextResponse.json({ message: 'Order updated successfully', order });
  } catch (error) {
    console.error('Update order status error:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
