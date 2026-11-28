import type { Metadata } from "next";
import "./voyage.css";
export const metadata: Metadata = { title: "Chandrabhanu Prusty — The Grand Line", description: "Computer Engineering student at VESIT and GDG on Campus Organizer. A developer’s journey." };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en" suppressHydrationWarning><body>{children}</body></html>; }

