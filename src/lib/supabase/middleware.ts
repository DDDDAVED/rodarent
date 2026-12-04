import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database, RoleName } from "@/types/database";

const PROTECTED_PREFIXES = ["/dashboard", "/checkout", "/owner", "/admin"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("account_status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profile?.account_status === "Suspended") {
      await supabase.auth.signOut();
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "?error=suspended";
      const redirectResp = NextResponse.redirect(loginUrl);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResp.cookies.set(cookie.name, cookie.value, cookie);
      });
      return redirectResp;
    }
  }

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname + request.nextUrl.search);
    loginUrl.searchParams.set("error", "unauthenticated");
    return NextResponse.redirect(loginUrl);
  }

  if (user && (pathname.startsWith("/owner") || pathname.startsWith("/admin"))) {
    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("roles(role_name)")
      .eq("user_id", user.id);

    const roleNames = (roleRows ?? [])
      .map((row) => {
        const r = row.roles as unknown as { role_name?: RoleName } | null;
        return r?.role_name;
      })
      .filter((r): r is RoleName => Boolean(r));

    if (pathname.startsWith("/admin") && !roleNames.includes("Admin")) {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = "/dashboard";
      dashUrl.search = "?error=forbidden_admin";
      return NextResponse.redirect(dashUrl);
    }

    if (pathname.startsWith("/owner") && !roleNames.includes("Owner")) {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = "/dashboard";
      dashUrl.search = "?error=forbidden_owner";
      return NextResponse.redirect(dashUrl);
    }
  }

  return supabaseResponse;
}
