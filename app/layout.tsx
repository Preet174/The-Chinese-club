import type { Metadata } from 'next';
import './globals.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { StoreProvider } from '@/lib/store';
export const metadata: Metadata = {
  title: 'THE CHINESE CLUB | Chinese Restaurant & Food Delivery',
  description: 'Order premium Chinese food online from THE CHINESE CLUB. Dim sum, noodles, wok specials, table reservations and rewards.',
  openGraph: { title: 'THE CHINESE CLUB', description: 'Premium Chinese restaurant — order online.', type: 'website' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <StoreProvider><Nav /><main className="min-h-screen">{children}</main><Footer /></StoreProvider>
    </body></html>
  );
}
