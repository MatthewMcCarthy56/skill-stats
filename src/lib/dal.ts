import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Domain } from "@/types/domain";
import { cloneDefaultDomains, isValidDomains } from "@/lib/domains";

export const verifySession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single();
  if (!profile) {
    redirect("/login");
  }

  return { userId: user.id, username: profile.username };
});

export async function getSkillData(userId: string): Promise<Domain[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("skill_data")
    .select("domains")
    .eq("user_id", userId)
    .single();

  return isValidDomains(data?.domains) ? data.domains : cloneDefaultDomains();
}
