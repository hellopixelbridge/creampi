import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "Creamπ — Find something worth staying up for",
 description: "An intimate home for films, short stories, and the people who make them. Stay curious. Stay a little longer.",
 icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en" className="dark"><body>{children}</body></html>;
}
