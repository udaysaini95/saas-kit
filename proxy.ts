import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { clerkClient } from "@clerk/nextjs/server";



const publicRoutes = ["/", "/api/webhook/register", "/sign-in", "/sign-up"];

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)","/admin(.*)"]);
const isAdminRoute = createRouteMatcher(['/admin(.*)'])

export default clerkMiddleware(async (auth, req) => {
  const { userId,isAuthenticated, redirectToSignIn} = await auth()

  // protect unauthorised
  if (!userId && !publicRoutes.includes(req.nextUrl.pathname))
  {
     return NextResponse.redirect(new URL("/sign-in", req.url))
  }
  
  if (userId) {
   try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const role = user.publicMetadata?.role as String | undefined;
     console.log(user.publicMetadata);
     console.log(role);
     

    // admin role redirection
    if (role === "admin" && req.nextUrl.pathname=== "/dashboard")
    {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url))
    }
    
    if (role !== "admin" && req.nextUrl.pathname=== "/admin/dashboard")
    {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    // redirect auth users trying to access public routes
    if (publicRoutes.includes(req.nextUrl.pathname))
    {
      return NextResponse.redirect(new URL(role==="admin" ? "/admin/dashboard" : "dashboard", req.url))
    }
   } catch (error) {
     console.log(error);
     return NextResponse.redirect(new URL("/error", req.url))
    
   }
  }

})



export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    // Always run for Clerk-specific frontend API routes
    '/__clerk/(.*)',
  ],
}