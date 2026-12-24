import { requireSupabase } from "@/lib/supabase";

const APP_URL = "https://visibilite-pulse-32g33ql5q-fintalabo.vercel.app";

/**
 * Supabase Auth boundary for VisibilitePulse.
 * Roles are read from the protected user_roles table; they are never accepted
 * from user-editable auth metadata.
 */
function toAppUser(user, role = "member") {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email ?? "",
    full_name:
      user.user_metadata?.full_name ??
      user.user_metadata?.name ??
      user.email?.split("@")[0] ??
      "Membre",
    role,
    created_at: user.created_at,
  };
}

export async function getCurrentAppUser() {
  const client = requireSupabase();
  const { data: { user }, error } = await client.auth.getUser();
  if (error) throw error;
  if (!user) return null;

  const { data: roleRow, error: roleError } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError) throw roleError;
  return toAppUser(user, roleRow?.role ?? "member");
}

export async function signInWithPassword(email, password) {
  const client = requireSupabase();
  const { error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return getCurrentAppUser();
}

export async function signUpWithEmail({ email, password, fullName, redirectTo = APP_URL }) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName?.trim() || email.trim().split("@")[0] },
      emailRedirectTo: redirectTo,
    },
  });
  if (error) throw error;
  return {
    user: toAppUser(data.user),
    requiresEmailConfirmation: !data.session,
  };
}

export async function verifySignupCode(email, token) {
  const client = requireSupabase();
  const { error } = await client.auth.verifyOtp({
    email: email.trim(),
    token: String(token).trim(),
    type: "signup",
  });
  if (error) throw error;
  return getCurrentAppUser();
}

export async function resendSignupCode(email, redirectTo = APP_URL) {
  const client = requireSupabase();
  const { error } = await client.auth.resend({
    type: "signup",
    email: email.trim(),
    options: { emailRedirectTo: redirectTo },
  });
  if (error) throw error;
}

export async function sendPasswordReset(email, redirectTo = APP_URL + "/reset-password") {
  const client = requireSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });
  if (error) throw error;
}

export async function updatePassword(newPassword) {
  const client = requireSupabase();
  const { data, error } = await client.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return toAppUser(data.user);
}

export async function signOut() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function signInWithOAuth(provider, redirectTo) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
    },
  });
  if (error) throw error;
  return data;
}

export function onAuthStateChange(callback) {
  const client = requireSupabase();
  const { data } = client.auth.onAuthStateChange((event, session) => {
    callback({
      event,
      user: toAppUser(session?.user ?? null),
      session,
    });
  });
  return () => data.subscription.unsubscribe();
}
