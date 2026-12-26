export type ProfileMediaReference =
  | { kind: "empty" }
  | { kind: "existing" }
  | { kind: "invalid" }
  | { kind: "upload"; id: string };

/** The profile editor can round-trip an existing alias or submit a newly uploaded asset. */
export function profileMediaReference(value: string | undefined, user: string, field: "avatar" | "cover"): ProfileMediaReference {
  if (value === undefined) return { kind: "existing" };
  if (value === "") return { kind: "empty" };
  const own = field === "avatar" ? `/api/media/profile/${user}` : `/api/media/profile/${user}?cover=1`;
  if (value === own) return { kind: "existing" };
  const match = value.match(/^\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);
  return match ? { kind: "upload", id: match[1] } : { kind: "invalid" };
}
