import { createServerClient, type SetAllCookies } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const responseCookies: Parameters<SetAllCookies>[0] = [];
  const responseHeaders = new Headers();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          responseCookies.push(...cookiesToSet);

          for (const [name, value] of Object.entries(headers)) {
            responseHeaders.set(name, value);
          }
        },
      },
    },
  );

  await supabase.auth.getClaims();

  const response = NextResponse.next({ request, headers: responseHeaders });

  for (const { name, value, options } of responseCookies) {
    response.cookies.set(name, value, options);
  }

  return response;
}

export const config = { matcher: ['/', '/login'] };
