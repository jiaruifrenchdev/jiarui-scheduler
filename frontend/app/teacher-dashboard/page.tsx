import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { TeacherDashboardContent } from "./dashboard-content";

export default async function TeacherDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, preferred_name, email, phone, wechat, role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") {
    redirect("/admin-dashboard");
  }

  if (profile?.role !== "teacher") {
    redirect("/student-dashboard");
  }

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
  const accessToken = (await supabase.auth.getSession()).data.session?.access_token ?? "";
  let courses: { id: string; name: string }[] = [];
  try {
    const coursesResponse = await fetch(`${apiBase}/teacher/courses`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (coursesResponse.ok) {
      courses = await coursesResponse.json();
    }
  } catch {
    // If the API call fails, fall back to an empty course list.
  }

  return (
    <TeacherDashboardContent
      fallbackEmail={user.email}
      profile={{
        full_name: profile?.full_name ?? null,
        preferred_name: profile?.preferred_name ?? null,
        email: profile?.email ?? user.email ?? null,
        phone: profile?.phone ?? null,
        wechat: profile?.wechat ?? null,
      }}
      courses={courses}
    />
  );
}
