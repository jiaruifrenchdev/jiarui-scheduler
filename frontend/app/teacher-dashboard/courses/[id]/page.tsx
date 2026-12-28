import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { TeacherCourseDetailContent } from "./course-detail-content";

export default async function TeacherCourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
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
  const authHeaders = { Authorization: `Bearer ${accessToken}` };

  let course: { id: string; name: string; zoom_link: string | null; drive_link: string | null } | null =
    null;
  try {
    const courseResponse = await fetch(`${apiBase}/admin/courses/${id}`, { headers: authHeaders });
    if (courseResponse.ok) {
      course = await courseResponse.json();
    }
  } catch {
    // If the API call fails, treat the course as not found.
  }

  let teacher: { id: string; full_name: string | null } | null = null;
  try {
    const teacherResponse = await fetch(`${apiBase}/admin/courses/${id}/teacher`, {
      headers: authHeaders,
    });
    if (teacherResponse.ok) {
      teacher = await teacherResponse.json();
    }
  } catch {
    // If the API call fails, treat the course as having no assigned teacher.
  }

  let students: { id: string; full_name: string | null; preferred_name: string | null; email: string | null }[] =
    [];
  try {
    const studentsResponse = await fetch(`${apiBase}/admin/courses/${id}/students`, {
      headers: authHeaders,
    });
    if (studentsResponse.ok) {
      students = await studentsResponse.json();
    }
  } catch {
    // If the API call fails, fall back to an empty student list.
  }

  return (
    <TeacherCourseDetailContent
      fallbackEmail={user.email}
      profile={{
        full_name: profile?.full_name ?? null,
        preferred_name: profile?.preferred_name ?? null,
        email: profile?.email ?? user.email ?? null,
        phone: profile?.phone ?? null,
        wechat: profile?.wechat ?? null,
      }}
      course={course}
      teacherName={teacher?.full_name ?? null}
      students={students}
    />
  );
}
