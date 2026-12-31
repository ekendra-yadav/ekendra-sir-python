import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function getRoutePath(url: URL) {
  // Supabase routes requests to /functions/v1/yca-api/<subpath>
  const pathname = url.pathname.replace(/\/+$/, "");
  const marker = "/yca-api";
  const idx = pathname.indexOf(marker);
  if (idx === -1) return pathname || "/";
  const sub = pathname.slice(idx + marker.length);
  return sub || "/";
}

async function writeAuditLog(
  supabaseAdmin: ReturnType<typeof createClient>,
  adminId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  details: Record<string, unknown> = {}
) {
  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: adminId,
    action,
    target_type: targetType,
    target_id: targetId,
    details,
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: "Server configuration is missing." }, 500);
  }

  const url = new URL(req.url);
  const path = getRoutePath(url);
  const method = req.method.toUpperCase();

  if (method === "GET" && (path === "/health" || path === "/")) {
    return json({
      ok: true,
      service: "yca-api",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
    });
  }

  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return json({ error: "Missing or invalid authorization header." }, 401);
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return json({ error: "Missing access token." }, 401);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !userData?.user) {
    return json({ error: "Your session is invalid or expired. Please log in again." }, 401);
  }

  const user = userData.user;
  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, full_name, email, role, completed_lessons, created_at, last_seen_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return json({ error: "Account profile not found." }, 404);
  }

  const isAdmin = profile.role === "admin";
  const requireAdmin = () => {
    if (!isAdmin) return json({ error: "Admin access required." }, 403);
    return null;
  };

  let body: Record<string, unknown> = {};
  if (method === "POST" || method === "PUT" || method === "PATCH") {
    try {
      const text = await req.text();
      body = text ? JSON.parse(text) : {};
    } catch {
      return json({ error: "Invalid JSON request body." }, 400);
    }
  }

  try {
    // GET /me
    if (method === "GET" && path === "/me") {
      const [quizRes, qRes, snippetRes] = await Promise.all([
        supabaseAdmin
          .from("quiz_attempts")
          .select("id, quiz_type, score, total_questions")
          .eq("user_id", user.id),
        supabaseAdmin
          .from("student_questions")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("status", "open"),
        supabaseAdmin
          .from("code_snippets")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
      ]);

      return json({
        profile,
        stats: {
          completedLessons: Array.isArray(profile.completed_lessons) ? profile.completed_lessons.length : 0,
          quizAttempts: quizRes.data?.length || 0,
          openQuestions: qRes.count || 0,
          savedSnippets: snippetRes.count || 0,
        },
      });
    }

    // PATCH /me/progress
    if (method === "PATCH" && path === "/me/progress") {
      const list = Array.isArray(body.completedLessons)
        ? Array.from(new Set(body.completedLessons.filter((v): v is string => typeof v === "string")))
        : null;
      if (!list) return json({ error: "completedLessons array is required." }, 400);

      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ completed_lessons: list, last_seen_at: new Date().toISOString() })
        .eq("id", user.id);

      if (error) return json({ error: error.message }, 500);
      return json({ completedLessons: list });
    }

    // GET /snippets
    if (method === "GET" && path === "/snippets") {
      const lessonId = url.searchParams.get("lessonId");
      let query = supabaseAdmin
        .from("code_snippets")
        .select("id, lesson_id, topic, code, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (lessonId) {
        const { data, error } = await query.eq("lesson_id", lessonId).maybeSingle();
        if (error) return json({ error: error.message }, 500);
        return json({ snippet: data });
      }
      const { data, error } = await query;
      if (error) return json({ error: error.message }, 500);
      return json({ snippets: data || [] });
    }

    // PUT / DELETE /snippets/:lessonId
    const snippetMatch = path.match(/^\/snippets\/([^/]+)$/);
    if (snippetMatch) {
      const lessonId = decodeURIComponent(snippetMatch[1]);
      if (method === "PUT") {
        const code = typeof body.code === "string" ? body.code : null;
        const topic = typeof body.topic === "string" ? body.topic.slice(0, 200) : "";
        if (code === null || code.length > 50000) {
          return json({ error: "Valid Python code string (max 50KB) is required." }, 400);
        }
        const { data, error } = await supabaseAdmin
          .from("code_snippets")
          .upsert(
            {
              user_id: user.id,
              lesson_id: lessonId,
              topic,
              code,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,lesson_id" }
          )
          .select("id, lesson_id, topic, code, updated_at")
          .single();

        if (error) return json({ error: error.message }, 500);
        return json({ snippet: data });
      }
      if (method === "DELETE") {
        const { error } = await supabaseAdmin
          .from("code_snippets")
          .delete()
          .eq("user_id", user.id)
          .eq("lesson_id", lessonId);

        if (error) return json({ error: error.message }, 500);
        return json({ success: true });
      }
    }

    // GET / POST /announcements
    if (path === "/announcements") {
      if (method === "GET") {
        const { data, error } = await supabaseAdmin
          .from("announcements")
          .select("id, author_id, title, body, pinned, created_at, updated_at")
          .order("pinned", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(50);

        if (error) return json({ error: error.message }, 500);
        return json({ announcements: data || [] });
      }
      if (method === "POST") {
        const denied = requireAdmin();
        if (denied) return denied;
        const title = typeof body.title === "string" ? body.title.trim() : "";
        const text = typeof body.body === "string" ? body.body.trim() : "";
        const pinned = Boolean(body.pinned);
        if (title.length < 2 || title.length > 140 || text.length < 2 || text.length > 2000) {
          return json({ error: "Title (2-140 chars) and message (2-2000 chars) are required." }, 400);
        }
        const { data, error } = await supabaseAdmin
          .from("announcements")
          .insert({ author_id: user.id, title, body: text, pinned })
          .select("id, author_id, title, body, pinned, created_at, updated_at")
          .single();

        if (error) return json({ error: error.message }, 500);
        await writeAuditLog(supabaseAdmin, user.id, "announcement.create", "announcement", data.id, {
          title,
          pinned,
        });
        return json({ announcement: data }, 201);
      }
    }

    // PATCH / DELETE /announcements/:id
    const announcementMatch = path.match(/^\/announcements\/([^/]+)$/);
    if (announcementMatch) {
      const denied = requireAdmin();
      if (denied) return denied;
      const announcementId = announcementMatch[1];
      if (!UUID_REGEX.test(announcementId)) {
        return json({ error: "Invalid announcement ID." }, 400);
      }
      if (method === "PATCH") {
        const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if (typeof body.pinned === "boolean") updates.pinned = body.pinned;
        if (typeof body.title === "string") updates.title = body.title.trim();
        if (typeof body.body === "string") updates.body = body.body.trim();

        const { data, error } = await supabaseAdmin
          .from("announcements")
          .update(updates)
          .eq("id", announcementId)
          .select("id, author_id, title, body, pinned, created_at, updated_at")
          .single();

        if (error) return json({ error: error.message }, 500);
        await writeAuditLog(supabaseAdmin, user.id, "announcement.update", "announcement", announcementId, updates);
        return json({ announcement: data });
      }
      if (method === "DELETE") {
        const { error } = await supabaseAdmin.from("announcements").delete().eq("id", announcementId);
        if (error) return json({ error: error.message }, 500);
        await writeAuditLog(supabaseAdmin, user.id, "announcement.delete", "announcement", announcementId);
        return json({ success: true });
      }
    }

    // GET / POST /questions
    if (path === "/questions") {
      if (method === "GET") {
        let query = supabaseAdmin
          .from("student_questions")
          .select("id, user_id, lesson_id, topic, question, answer, status, answered_by, answered_at, created_at")
          .order("created_at", { ascending: false })
          .limit(200);
        if (!isAdmin) query = query.eq("user_id", user.id);

        const { data, error } = await query;
        if (error) return json({ error: error.message }, 500);
        return json({ questions: data || [] });
      }
      if (method === "POST") {
        const question = typeof body.question === "string" ? body.question.trim() : "";
        const lessonId = typeof body.lessonId === "string" ? body.lessonId.slice(0, 100) : null;
        const topic = typeof body.topic === "string" ? body.topic.slice(0, 200) : null;
        if (question.length < 4 || question.length > 1000) {
          return json({ error: "Please write a question between 4 and 1000 characters." }, 400);
        }
        const { data, error } = await supabaseAdmin
          .from("student_questions")
          .insert({ user_id: user.id, lesson_id: lessonId, topic, question, status: "open" })
          .select("id, user_id, lesson_id, topic, question, answer, status, answered_by, answered_at, created_at")
          .single();

        if (error) return json({ error: error.message }, 500);
        return json({ question: data }, 201);
      }
    }

    // PATCH /questions/:id/answer
    const answerMatch = path.match(/^\/questions\/([^/]+)\/answer$/);
    if (answerMatch && method === "PATCH") {
      const denied = requireAdmin();
      if (denied) return denied;
      const questionId = answerMatch[1];
      if (!UUID_REGEX.test(questionId)) return json({ error: "Invalid question ID." }, 400);

      const answer = typeof body.answer === "string" ? body.answer.trim() : "";
      if (answer.length < 2 || answer.length > 2000) {
        return json({ error: "Please enter a reply between 2 and 2000 characters." }, 400);
      }

      const { data, error } = await supabaseAdmin
        .from("student_questions")
        .update({
          answer,
          status: "answered",
          answered_by: user.id,
          answered_at: new Date().toISOString(),
        })
        .eq("id", questionId)
        .select("id, user_id, lesson_id, topic, question, answer, status, answered_by, answered_at, created_at")
        .single();

      if (error) return json({ error: error.message }, 500);
      await writeAuditLog(supabaseAdmin, user.id, "question.answer", "student_question", questionId, {
        topic: data.topic,
      });
      return json({ question: data });
    }

    // DELETE /questions/:id
    const questionMatch = path.match(/^\/questions\/([^/]+)$/);
    if (questionMatch && method === "DELETE") {
      const questionId = questionMatch[1];
      if (!UUID_REGEX.test(questionId)) return json({ error: "Invalid question ID." }, 400);

      const { data: existing } = await supabaseAdmin
        .from("student_questions")
        .select("id, user_id")
        .eq("id", questionId)
        .maybeSingle();

      if (!existing) return json({ error: "Question not found." }, 404);
      if (existing.user_id !== user.id && !isAdmin) {
        return json({ error: "You can only delete your own questions." }, 403);
      }

      const { error } = await supabaseAdmin.from("student_questions").delete().eq("id", questionId);
      if (error) return json({ error: error.message }, 500);
      if (isAdmin && existing.user_id !== user.id) {
        await writeAuditLog(supabaseAdmin, user.id, "question.delete", "student_question", questionId);
      }
      return json({ success: true });
    }

    // GET /admin/overview
    if (method === "GET" && path === "/admin/overview") {
      const denied = requireAdmin();
      if (denied) return denied;

      const [profilesRes, quizzesRes, questionsRes, announcementsRes, logsRes, snippetsRes] =
        await Promise.all([
          supabaseAdmin
            .from("profiles")
            .select("id, full_name, email, role, completed_lessons, created_at, last_seen_at")
            .order("created_at", { ascending: false }),
          supabaseAdmin
            .from("quiz_attempts")
            .select("id, user_id, quiz_type, topic, score, total_questions, created_at")
            .order("created_at", { ascending: false })
            .limit(500),
          supabaseAdmin
            .from("student_questions")
            .select("id, user_id, lesson_id, topic, question, answer, status, answered_by, answered_at, created_at")
            .order("created_at", { ascending: false })
            .limit(200),
          supabaseAdmin
            .from("announcements")
            .select("id, author_id, title, body, pinned, created_at, updated_at")
            .order("pinned", { ascending: false })
            .order("created_at", { ascending: false })
            .limit(50),
          supabaseAdmin
            .from("admin_audit_logs")
            .select("id, admin_id, action, target_type, target_id, details, created_at")
            .order("created_at", { ascending: false })
            .limit(100),
          supabaseAdmin.from("code_snippets").select("user_id"),
        ]);

      const snippetCounts: Record<string, number> = {};
      for (const row of snippetsRes.data || []) {
        snippetCounts[row.user_id] = (snippetCounts[row.user_id] || 0) + 1;
      }

      return json({
        users: profilesRes.data || [],
        attempts: quizzesRes.data || [],
        questions: questionsRes.data || [],
        announcements: announcementsRes.data || [],
        auditLogs: logsRes.data || [],
        snippetCounts,
      });
    }

    // POST /admin/users/:id/reset-progress
    const resetMatch = path.match(/^\/admin\/users\/([^/]+)\/reset-progress$/);
    if (resetMatch && method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const targetId = resetMatch[1];
      if (!UUID_REGEX.test(targetId)) return json({ error: "Invalid user ID." }, 400);

      const { data: target } = await supabaseAdmin
        .from("profiles")
        .select("id, email, full_name, role")
        .eq("id", targetId)
        .maybeSingle();

      if (!target) return json({ error: "Student not found." }, 404);
      if (target.role === "admin") return json({ error: "Admin accounts cannot be reset here." }, 403);

      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ completed_lessons: [] })
        .eq("id", targetId);

      if (error) return json({ error: error.message }, 500);
      await writeAuditLog(supabaseAdmin, user.id, "user.reset_progress", "profile", targetId, {
        email: target.email,
        full_name: target.full_name,
      });
      return json({ success: true, userId: targetId });
    }

    // DELETE /admin/users/:id
    const deleteUserMatch = path.match(/^\/admin\/users\/([^/]+)$/);
    if (deleteUserMatch && method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const targetId = deleteUserMatch[1];
      if (!UUID_REGEX.test(targetId)) return json({ error: "Invalid user ID." }, 400);
      if (targetId === user.id) return json({ error: "You cannot remove your own admin account." }, 400);

      const { data: target } = await supabaseAdmin
        .from("profiles")
        .select("id, email, full_name, role")
        .eq("id", targetId)
        .maybeSingle();

      if (!target) return json({ error: "Student not found." }, 404);
      if (target.role === "admin") return json({ error: "Admin accounts cannot be removed here." }, 403);

      const { error } = await supabaseAdmin.auth.admin.deleteUser(targetId);
      if (error) return json({ error: error.message || "Failed to delete student." }, 500);

      await writeAuditLog(supabaseAdmin, user.id, "user.delete", "profile", targetId, {
        email: target.email,
        full_name: target.full_name,
      });
      return json({ success: true, deletedUserId: targetId });
    }

    // GET /admin/audit-logs
    if (method === "GET" && path === "/admin/audit-logs") {
      const denied = requireAdmin();
      if (denied) return denied;

      const { data, error } = await supabaseAdmin
        .from("admin_audit_logs")
        .select("id, admin_id, action, target_type, target_id, details, created_at")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) return json({ error: error.message }, 500);
      return json({ auditLogs: data || [] });
    }

    return json({ error: `Route not found: ${method} ${path}` }, 404);
  } catch (err) {
    console.error("yca-api error:", err);
    return json({ error: "Internal server error." }, 500);
  }
});
