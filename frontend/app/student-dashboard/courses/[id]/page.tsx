import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { StudentCourseDetailContent } from "./course-detail-content";

export default async function StudentCourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, preferred_name, email, phone, wechat, role, is_guaranteed")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") {
    redirect("/admin-dashboard");
  }

  if (profile?.role === "teacher") {
    redirect("/teacher-dashboard");
  }

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
  const accessToken = (await supabase.auth.getSession()).data.session?.access_token ?? "";
  const authHeaders = { Authorization: `Bearer ${accessToken}` };

  let course: { id: string; name: string; zoom_link: string | null; drive_link: string | null } | null =
    null;
  try {
    const courseResponse = await fetch(`${apiBase}/student/courses/${id}`, { headers: authHeaders });
    if (courseResponse.ok) {
      course = await courseResponse.json();
    }
  } catch {
    // If the API call fails, treat the course as not found.
  }

  let teacher: { id: string; full_name: string | null } | null = null;
  try {
    const teacherResponse = await fetch(`${apiBase}/student/courses/${id}/teacher`, {
      headers: authHeaders,
    });
    if (teacherResponse.ok) {
      teacher = await teacherResponse.json();
    }
  } catch {
    // If the API call fails, treat the course as having no assigned teacher.
  }

  return (
    <StudentCourseDetailContent
      fallbackEmail={user.email}
      profile={{
        full_name: profile?.full_name ?? null,
        preferred_name: profile?.preferred_name ?? null,
        email: profile?.email ?? user.email ?? null,
        phone: profile?.phone ?? null,
        wechat: profile?.wechat ?? null,
      }}
      isGuaranteed={profile?.is_guaranteed ?? false}
      course={course}
      teacherName={teacher?.full_name ?? null}
    />
  );
}
