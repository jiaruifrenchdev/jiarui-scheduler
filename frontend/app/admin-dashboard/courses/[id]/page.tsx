import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { CourseDetailContent } from "./course-detail-content";

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

  if (profile?.role !== "admin") {
    redirect(profile?.role === "teacher" ? "/teacher-dashboard" : "/student-dashboard");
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
  let coTeacher: { id: string; full_name: string | null } | null = null;
  try {
    const teachersResponse = await fetch(`${apiBase}/admin/courses/${id}/teachers`, {
      headers: authHeaders,
    });
    if (teachersResponse.ok) {
      const data = await teachersResponse.json();
      teacher = data.teacher ?? null;
      coTeacher = data.co_teacher ?? null;
    }
  } catch {
    // If the API call fails, treat the course as having no assigned teachers.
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
    <CourseDetailContent
      fallbackEmail={user.email}
      profile={{
        full_name: profile?.full_name ?? null,
        preferred_name: profile?.preferred_name ?? null,
        email: profile?.email ?? user.email ?? null,
        phone: profile?.phone ?? null,
        wechat: profile?.wechat ?? null,
      }}
      course={course}
      teacher={teacher}
      coTeacher={coTeacher}
      students={students}
    />
  );
}
