import type { Metadata } from "next";
import "./globals.css";
import "./extra.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = { title: "TaskFlow", description: "A focused task management workspace" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body suppressHydrationWarning><ServiceWorkerRegister />{children}</body></html>;
}
