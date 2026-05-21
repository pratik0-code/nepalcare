import type { Metadata } from "next";
import "./globals.css";
import Topbar from "./components/Topbar";
import Sidebar from "./components/Sidebar";
import { headers } from 'next/headers'

export const metadata: Metadata = {
  title: "NepalCare — National Health Record System",
  description: "Centralized health record system for hospitals in Nepal",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const role = headersList.get('x-user-role');
  const name = headersList.get('x-user-name');
  const hospitalName = headersList.get('x-user-hospital-name');
  
  const isAuthenticated = !!role;

  return (
    <html lang="en">
      <body>
        {isAuthenticated ? (
          <>
            <Topbar userName={name} hospitalName={hospitalName} />
            <div className="layout">
              <Sidebar role={role} />
              <main className="main">
                {children}
              </main>
            </div>
          </>
        ) : (
          <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {children}
          </main>
        )}
      </body>
    </html>
  );
}
