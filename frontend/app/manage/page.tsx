import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { ManageContent } from "./manage-content";

export default async function ManagePage() {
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
    redirect("/reservation");
  }

  return (
    <ManageContent
      fallbackEmail={user.email}
      profile={{
        full_name: profile?.full_name ?? null,
        preferred_name: profile?.preferred_name ?? null,
        email: profile?.email ?? user.email ?? null,
        phone: profile?.phone ?? null,
        wechat: profile?.wechat ?? null,
      }}
    />
  );
}
