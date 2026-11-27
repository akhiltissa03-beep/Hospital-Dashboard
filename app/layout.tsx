import type { Metadata } from "next";
import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./dark-theme.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LifeLine: live ICU, blood and antivenom availability",
  description: "Find ICU beds, ventilators, blood and antivenom near you in real time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {/* Apply the saved theme before first paint so the page never flashes the wrong colours */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("ll_theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
