import './globals.css';
import { Bebas_Neue, Barlow_Condensed, Barlow } from 'next/font/google';
import RevealObserver from '../components/RevealObserver';
import { TransitionProvider } from '../components/TransitionProvider';

const bebasNeue = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' });
const barlowCondensed = Barlow_Condensed({ weight: ['400', '600', '700'], subsets: ['latin'], variable: '--font-barlow-condensed' });
const barlow = Barlow({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-barlow' });

export const metadata = {
  title: 'FORGEFIT — Train Hard. Track Smart.',
  description: 'The Ultimate Fitness Tracker',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  openGraph: {
    title: 'FORGEFIT — Train Hard. Track Smart.',
    description: 'The Ultimate Fitness Tracker',
    type: 'website',
  },
  manifest: '/manifest.json',
  themeColor: '#000000',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${bebasNeue.variable} ${barlowCondensed.variable} ${barlow.variable}`}>
      <body>
        <RevealObserver />
        <TransitionProvider>{children}</TransitionProvider>
      </body>
    </html>
  );
}
