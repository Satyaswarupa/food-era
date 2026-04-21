import './globals.css';

export const metadata = {
  title: 'Auth App',
  description: 'Next.js Auth with MongoDB',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 font-sans">{children}</body>
    </html>
  );
}