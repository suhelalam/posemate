import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
const geist=Geist({variable:"--font-geist",subsets:["latin"]});
const mono=Geist_Mono({variable:"--font-mono",subsets:["latin"]});
export const metadata:Metadata={title:{default:"PoseMate — Find your angles",template:"%s — PoseMate"},description:"Pick your spot and get simple, confident posing ideas in seconds."};
export default function RootLayout({children}:LayoutProps<"/">){return <html lang="en" className={`${geist.variable} ${mono.variable}`}><body>{children}<Toaster position="top-center" richColors/></body></html>}
