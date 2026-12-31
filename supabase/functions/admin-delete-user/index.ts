import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Server configuration is missing." }, 500);
  }

  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ error: "Missing or invalid authorization header." }, 401);
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return jsonResponse({ error: "Missing access token." }, 401);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // 1. Verify caller identity directly against Supabase Auth
  const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !userData?.user) {
    return jsonResponse({ error: "Your session is invalid or expired. Please log in again." }, 401);
  }

  const caller = userData.user;

  // 2. Verify caller is an admin in public.profiles
  const { data: callerProfile, error: callerProfileError } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", caller.id)
    .maybeSingle();

  if (callerProfileError || callerProfile?.role !== "admin") {
    return jsonResponse({ error: "Only the site admin can remove students." }, 403);
  }

  // 3. Parse and validate target userId
  let body: { userId?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON request body." }, 400);
  }

  const userId = typeof body.userId === "string" ? body.userId.trim() : "";
  if (!UUID_REGEX.test(userId)) {
    return jsonResponse({ error: "A valid student ID is required." }, 400);
  }

  if (userId === caller.id) {
    return jsonResponse({ error: "You cannot remove your own admin account." }, 400);
  }

  // 4. Confirm the target account exists and is not an admin
  const { data: targetProfile, error: targetProfileError } = await supabaseAdmin
    .from("profiles")
    .select("id, role, email, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (targetProfileError) {
    return jsonResponse({ error: "Could not look up that user account." }, 500);
  }

  if (!targetProfile) {
    return jsonResponse({ error: "That user was not found." }, 404);
  }

  if (targetProfile.role === "admin") {
    return jsonResponse({ error: "Admin accounts cannot be removed here." }, 403);
  }

  // 5. Permanently delete the user from Supabase Auth (cascades to public.profiles & sessions)
  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (deleteError) {
    return jsonResponse({ error: deleteError.message || "Failed to remove student account." }, 500);
  }

  return jsonResponse({
    success: true,
    deletedUserId: userId,
    deletedEmail: targetProfile.email,
  });
});
