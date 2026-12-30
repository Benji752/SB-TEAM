import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { apiFetch } from "@/lib/apiFetch";
import { queryClient } from "@/lib/queryClient";
export function useAuth() {
  const { data: user, isLoading, error } = useQuery<any>({
    queryKey: ["/api/user"], queryFn: async () => {
      const res = await apiFetch("/api/user");
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Impossible de charger votre profil. Réessayez.");
      return res.json();
    }, retry: false, staleTime: 60000,
  });
  const logout = async () => {
    await apiFetch("/api/logout", { method: "POST" }).catch(() => {});
    await supabase.auth.signOut();
    queryClient.clear(); sessionStorage.removeItem("login_logged");
    document.cookie = "sb-user-id=; path=/; max-age=0";
    window.location.replace("/");
  };
  return { user, isLoading, error, logout };
}
