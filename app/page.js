// app/page.js
import { getUser } from './lib/auth';
import { redirect } from 'next/navigation';
import HomeClient from './HomeClient';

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
  return <HomeClient user={user} foods={foods} />;
}