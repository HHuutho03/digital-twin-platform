import './globals.css';

export const metadata = {
  title: 'StarGlobal Ops - Giám sát Kỹ thuật số',
  description: 'Hệ thống giám sát và quản lý vận hành nhà máy thông minh - StarGlobal 3D.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@450;500;600;700;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background-deep text-on-background overflow-hidden selection:bg-primary selection:text-on-primary">
        {children}
      </body>
    </html>
  );
}
