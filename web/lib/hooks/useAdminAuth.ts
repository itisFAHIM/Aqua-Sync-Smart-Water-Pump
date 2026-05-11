import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

export function useAdminAuth() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");

  useEffect(() => {
    async function checkAuth() {
      try {
        const { data: { session } } = await supabaseBrowser.auth.getSession();
        
        if (!session) {
          router.push("/admin/login");
          return;
        }
        
        const role = session.user.user_metadata?.role;
        
        // Strict role check
        if (role !== "admin") {
          console.warn("Unauthorized access attempt by non-admin user.");
          router.push("/portal/dashboard");
          return;
        }

        setAdminEmail(session.user.email || "Admin");
        setIsAuthorized(true);
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/admin/login");
      } finally {
        setLoadingAuth(false);
      }
    }
    
    checkAuth();
  }, [router]);

  return { isAuthorized, loadingAuth, adminEmail };
}
