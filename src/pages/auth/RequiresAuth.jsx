import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import useUserStore from "@/services/stores/userStore";
import { Skeleton } from "@/components/ui/skeleton";

const RequiresAuth = () => {
  const getUser = useUserStore((state) => state.getUser);
  const user = useUserStore((state) => state.user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      // If user object is null, attempt to fetch the user
      if (!user) {
        try {
          await getUser();
        } catch (error) {
          // Handle error if unable to fetch user
          console.error("Error fetching user:", error);
        }
      }
      setLoading(false);
    };

    checkUser();
  }, [user, getUser]);

  // Display loading state while fetching user
  if (loading)
    return (
      <div className="p-4">
        <Skeleton className="h-8 w-1/4 mb-4" />
        <Skeleton className="h-6 w-1/2 mb-4" />
        <Skeleton className="h-96 w-full mb-4" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;

  // Redirect based on user role
  switch (user.role_id) {
    case 1: // Admin
      return window.location.pathname.startsWith("/admin") ? (
        <Outlet />
      ) : (
        <Navigate to="/admin/dashboard" replace />
      );
    case 0: // Instructor
      return window.location.pathname.startsWith("/instructor") ? (
        <Outlet />
      ) : (
        <Navigate to="/instructor/dashboard" replace />
      );
    default:
      return <Navigate to="/login" replace />;
  }
};

export default RequiresAuth;
