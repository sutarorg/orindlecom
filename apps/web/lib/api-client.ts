import type { ApiEnvelope } from "@orindle/shared";

export async function api<T>(path: string, options: { method?: string; body?: unknown; headers?: Record<string,string> } = {}): Promise<ApiEnvelope<T>> {
  try {
    const response = await fetch(`/api${path}`, { method: options.method ?? (options.body === undefined ? "GET" : "POST"), credentials: "same-origin", headers: { ...(options.body === undefined ? {} : { "Content-Type": "application/json" }), ...options.headers }, body: options.body === undefined ? undefined : JSON.stringify(options.body), cache: "no-store" });
    const data = await response.json() as ApiEnvelope<T>;
    if (data && typeof data.ok === "boolean") return data;
    return { ok: false, code: "unavailable", message: "The server returned an unexpected response. No change is confirmed." };
  } catch { return { ok: false, code: "unavailable", message: "We couldn’t reach the server. No change is confirmed. Please try again." }; }
}

export function legacy<T>(result: ApiEnvelope<T>): {ok:true;data:T}|{ok:false;code:"unavailable"|"validation"|"unauthorized"|"not-found";message:string} {
  if (result.ok) return result;
  return { ok:false, code: ["validation","unauthorized","not-found"].includes(result.code) ? result.code as "validation"|"unauthorized"|"not-found" : "unavailable", message:result.message };
}

export async function uploadMedia(file: File, type: "logo" | "screenshot" | "cover" | "other" = "other") {
  const form = new FormData(); form.append("file",file); form.append("type",type);
  try { const response = await fetch("/api/media", { method:"POST",body:form,credentials:"same-origin" }); return await response.json() as ApiEnvelope<{id:string;path:string;url:string}>; }
  catch { return {ok:false,code:"unavailable",message:"The upload could not be confirmed. Please try again."} as const; }
}
