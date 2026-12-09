import{cookies}from"next/headers";import{redirect}from"next/navigation";import{AdminShell}from"@/components/admin-shell";import{adminAuth,isAllowedAdmin}from"@/lib/firebase-admin";
export const instant=false;
export default async function Layout({children}:{children:React.ReactNode}){try{const session=(await cookies()).get("posemate_session")?.value;if(!session)redirect("/admin/login");const user=await adminAuth().verifySessionCookie(session,true);if(!await isAllowedAdmin(user.uid,user.email))redirect("/admin/login")}catch{redirect("/admin/login")}return <AdminShell>{children}</AdminShell>}
