"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidUsername, normalizeUsername, toSyntheticEmail } from "@/lib/auth";
import { cloneDefaultDomains } from "@/lib/domains";

export type AuthFormState =
  | {
      error: string;
    }
  | undefined;

export async function login(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Username and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: toSyntheticEmail(username),
    password,
  });
  if (error) {
    return { error: "Invalid username or password." };
  }

  redirect("/");
}

export async function signup(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Username and password are required." };
  }
  if (!isValidUsername(username)) {
    return {
      error: "Username must be 3-20 characters: lowercase letters, numbers, underscores.",
    };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: toSyntheticEmail(username),
    password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    if (createError?.code === "email_exists") {
      return { error: "Username is already taken." };
    }
    return { error: "Could not create account. Please try again." };
  }

  const userId = created.user.id;
  const { error: profileError } = await admin
    .from("profiles")
    .insert({ id: userId, username });
  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Username is already taken." };
  }

  await admin
    .from("skill_data")
    .insert({ user_id: userId, domains: cloneDefaultDomains() });

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: toSyntheticEmail(username),
    password,
  });
  if (signInError) {
    return { error: "Account created. Please log in." };
  }

  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function deleteAccount() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const admin = createAdminClient();
    await admin.auth.admin.deleteUser(user.id);
  }

  await supabase.auth.signOut();
  redirect("/login");
}
