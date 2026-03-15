import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ViewerNavbar } from "@/components/viewer-navbar"

export default async function ViewerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (error || !profile) {
    // Profile doesn't exist yet (trigger may not have fired) or DB error
    // Sign out and redirect to login to avoid infinite loops
    await supabase.auth.signOut()
    redirect("/login")
  }

  if (profile.role === "admin") redirect("/admin")

  return (
    <div className="min-h-screen">
      <ViewerNavbar profile={profile} />
      <main className="mx-auto max-w-6xl p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}
