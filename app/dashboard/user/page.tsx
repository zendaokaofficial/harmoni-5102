import { createClient } from "@/utils/supabase/server";
import { notFound, redirect } from "next/navigation";
import ClientUserPage from "./client-page";

export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  const user = data?.user;

  if (!user) {
    // not authenticated -> redirect to login
    redirect("/login");
  }

  // fetch profile to check roles
  const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).single();

  if (error || !profile) {
    // If no profile or error, hide page (404)
    notFound();
  }

  const role = profile.role;
  const roles = Array.isArray(role) ? role : typeof role === "string" ? [role] : [];
  const isAdmin = roles.some((r: any) => typeof r === "string" && r.toLowerCase().includes("admin"));

  if (!isAdmin) {
    notFound();
  }

  // Admin: render client page
  return <ClientUserPage />;
}