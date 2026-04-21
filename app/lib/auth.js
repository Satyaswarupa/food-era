// lib/auth.js
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export async function getUser() {
  try {
    const cookieStore = await cookies();        // ← Added await
    const token = cookieStore.get('token')?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}