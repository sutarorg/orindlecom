import type { ServiceResult } from "@/lib/types";
import { api, legacy } from "@/lib/api-client";
import { emptyAdminData, type AdminData, type AdminSession } from "@/lib/admin";
export type AdminMutation={action:string;resource:string;resourceId?:string;reason?:string;metadata?:Record<string,unknown>};
const available=!!(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY));
export const adminService={available,async getSession():Promise<AdminSession|null>{if(!available)return null;const r=await api<AdminSession>("/admin/session");return r.ok?r.data:null;},async getData():Promise<AdminData>{if(!available)return emptyAdminData;const r=await api<AdminData>("/admin/data");return r.ok?r.data:emptyAdminData;},async mutate(input:AdminMutation):Promise<ServiceResult<{csv?:string}>>{if(!available)return {ok:false,code:"unavailable",message:`Admin changes are not connected yet. ${input.action} was not performed, nothing was saved, and no audit entry was created.`};return legacy(await api<{csv?:string}>("/admin/mutate",{body:input}));}};
