"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function DashboardLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { loadUser, isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    // Load user on mount
    const initAuth = async () => {
      await loadUser();
    };
    
    initAuth();
  }, [loadUser]);

  // Check authentication after user is loaded
  useEffect(() => {
    // Only redirect if we've finished loading and not authenticated
    if (user === null && isAuthenticated === false) {
      router.push("/login");
    }
  }, [user, isAuthenticated, router]);

  // Show loading or render content
  if (user === null && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
