import{NextResponse,type NextRequest}from"next/server";
export function proxy(request:NextRequest){if(!request.cookies.has("posemate_session")){const url=new URL("/admin/login",request.url);url.searchParams.set("next",request.nextUrl.pathname);return NextResponse.redirect(url)}return NextResponse.next()}
export const config={matcher:["/admin/((?!login).*)"]};
