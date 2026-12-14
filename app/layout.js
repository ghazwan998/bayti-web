import './globals.css';
import Header from '../components/Header';

export const metadata = {
  title: 'بيتي | BAYTI',
  description: 'كل ما يحتاجه بيتك، في مكان واحد',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <footer className="wrap muted" style={{ padding: '40px 20px' }}>© بيتي | BAYTI</footer>
      </body>
    </html>
  );
}
