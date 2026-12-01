import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { AppShell } from "@/components/layout/app-shell";
import { TaskProvider } from "@/features/tasks/task-provider";
import { WorkspaceProvider } from "@/features/workspace/workspace-provider";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Team Planner",
    template: "%s · Team Planner",
  },
  description:
    "Personal and team task planning workspace for the Panthoris frontend assessment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <WorkspaceProvider>
          <TaskProvider>
            <AppShell>{children}</AppShell>
          </TaskProvider>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
