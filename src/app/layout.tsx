import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Health Assistant — AI Public Health Chatbot",
  description:
    "AI-driven public health chatbot for disease awareness. Get accurate, cited health information from verified medical sources.",
  keywords: [
    "health chatbot",
    "public health",
    "disease awareness",
    "medical information",
    "health assistant",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/health-icon.svg" type="image/svg+xml" />
      </head>
      <body>
        {/* Animated mesh background */}
        <div className="bg-mesh" />
        {children}
      </body>
    </html>
  );
}
