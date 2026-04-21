// app/api/food/route.js
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '../../lib/db';
import Food from '../../models/Food';

// GET all foods
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const showAll = searchParams.get('all') === 'true';

    const foods = await Food.find(showAll ? {} : { isActive: true })
      .sort({ createdAt: -1 });

    return NextResponse.json(foods);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch foods' }, { status: 500 });
  }
}

// POST - Add food
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return NextResponse.json({ error: 'Admin only' }, { status: 403 });

    const { name, description, price, image } = await request.json();

    await dbConnect();

    const food = await Food.create({
      name,
      description,
      price: Number(price),
      image,
      isActive: true,
      createdBy: decoded.userId
    });

    return NextResponse.json({ message: 'Food added successfully', food }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to add food' }, { status: 500 });
  }
}

// PUT - Update food (including toggle active)
export async function PUT(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return NextResponse.json({ error: 'Admin only' }, { status: 403 });

    const { id, name, description, price, image, isActive } = await request.json();

    if (!id) return NextResponse.json({ error: 'Food ID is required' }, { status: 400 });

    await dbConnect();

    const updatedFood = await Food.findByIdAndUpdate(
      id,
      { 
        ...(name && { name }),
        ...(description && { description }),
        ...(price && { price: Number(price) }),
        ...(image && { image }),
        ...(typeof isActive === 'boolean' && { isActive })
      },
      { new: true, runValidators: true }
    );

    if (!updatedFood) {
      return NextResponse.json({ error: 'Food not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Food updated successfully', 
      food: updatedFood 
    });

  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Failed to update food' }, { status: 500 });
  }
}