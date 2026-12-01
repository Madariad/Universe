import './globals.css';
import { I18nProvider } from '@/components/I18nProvider';

export const metadata = {
  title: 'Портал профориентации — Жетысуский университет им. И. Жансугурова',
  description:
    'Портал взаимодействия «Университет ↔ Школы» Центра карьеры, профориентации и трудоустройства Жетысуского университета им. И. Жансугурова',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1D72F3',
};

export default function RootLayout({ children }) {
  return (
    <html lang="kk">
      <body className="min-h-screen">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
