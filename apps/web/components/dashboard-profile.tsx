"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowUpRight,
  Globe,
  ImagePlus,
  LoaderCircle,
  Save,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DashboardCard,
  DashboardField,
  DashboardNotice,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import {
  dashboardErrors,
  dashboardInitials,
  dashboardProfileSchema,
} from "@/lib/dashboard";
import type { DashboardErrors, DashboardProfile } from "@/lib/dashboard";
import {
  dashboardProfileValue,
  dashboardService,
} from "@/lib/dashboard-service";
import { withBasePath } from "@/lib/paths";
import { uploadMedia } from "@/lib/api-client";

export function DashboardProfileEditor({
  profile,
  available,
}: {
  profile: DashboardProfile | null;
  available: boolean;
}) {
  const [values, setValues] = useState(dashboardProfileValue(profile));
  const [errors, setErrors] = useState<DashboardErrors>({});
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const objectUrls = useRef<string[]>([]);
  const notify = useDashboardFeedback();
  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );
  function update<K extends keyof DashboardProfile>(
    key: K,
    value: DashboardProfile[K],
  ) {
    setValues((old) => ({ ...old, [key]: value }));
    if (errors[key]) setErrors((old) => ({ ...old, [key]: undefined }));
  }
  async function file(key: "avatarUrl" | "coverUrl", files: FileList | null) {
    const item = files?.[0];
    if (!item) return;
    if (
      !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(
        item.type,
      ) ||
      item.size > 5 * 1024 * 1024
    ) {
      notify({
        message: "Choose a PNG, JPG, WebP or GIF image up to 5 MB.",
        tone: "error",
      });
      return;
    }
    if(available){const result=await uploadMedia(item,key==="avatarUrl"?"logo":"cover");if(!result.ok){notify({message:result.message,tone:"error"});return;}update(key,result.data.url);return;}
    const url = URL.createObjectURL(item);
    objectUrls.current.push(url);
    update(key, url);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const parsed = dashboardProfileSchema.safeParse(values);
    if (!parsed.success) {
      const found = dashboardErrors(parsed.error);
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first)
        window.setTimeout(
          () =>
            document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(),
          0,
        );
      return;
    }
    lock.current = true;
    setPending(true);
    try {
      const result = await dashboardService.saveProfile(parsed.data);
      if (!result.ok) {
        notify({ message: result.message });
        if (result.errors) setErrors(result.errors);
      } else notify({ message: "Profile saved.", tone: "success" });
    } catch {
      notify({
        message: "We couldn’t save that profile. Your form has been kept.",
        tone: "error",
      });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  function view() {
    if (available && profile?.username)
      window.location.assign(
        withBasePath(`/founders/${encodeURIComponent(profile.username)}`),
      );
    else
      notify({
        message:
          "A public profile isn’t connected yet. No public profile was opened.",
      });
  }
  return (
    <>
      <DashboardPageHeading
        eyebrow="MEET THE MAKER"
        title="My profile"
        description="Put a person behind the products you build."
        actions={
          <Button variant="outline" onClick={view}>
            <ArrowUpRight size={17} aria-hidden="true" />
            View public profile
          </Button>
        }
      />
      <DashboardNotice>
        <strong>Public profile, private account.</strong>
        <p>
          Email and account security details are never part of your public
          profile. Verified Maker status can’t be assigned here.
        </p>
      </DashboardNotice>
      <div className="dashboard-editor-grid">
        <form
          className="dashboard-card dashboard-editor-form"
          onSubmit={submit}
          noValidate
        >
          <div className="dashboard-tab-panel">
            <h2>Profile details</h2>
            <p>Introduce yourself in your own words.</p>
            <div className="dashboard-form-grid">
              <DashboardField label="Full name" error={errors.name}>
                <input
                  name="name"
                  value={values.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Your full name"
                  maxLength={100}
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                />
              </DashboardField>
              <DashboardField
                label="Username"
                hint="Unique; lowercase letters, numbers and underscores only."
                error={errors.username}
              >
                <input
                  name="username"
                  value={values.username}
                  onChange={(event) => update("username", event.target.value)}
                  placeholder="yourname"
                  maxLength={30}
                  autoComplete="username"
                  aria-invalid={!!errors.username}
                />
              </DashboardField>
              <DashboardField
                label="Bio"
                hint="Up to 400 characters."
                error={errors.bio}
              >
                <textarea
                  name="bio"
                  value={values.bio}
                  onChange={(event) => update("bio", event.target.value)}
                  rows={4}
                  maxLength={400}
                  placeholder="What are you building, and why?"
                />
              </DashboardField>
              <DashboardField label="Location" optional>
                <input
                  name="location"
                  value={values.location}
                  onChange={(event) => update("location", event.target.value)}
                  placeholder="City, country or wherever you work"
                  maxLength={100}
                />
              </DashboardField>
              <DashboardField label="Website" optional error={errors.website}>
                <input
                  name="website"
                  value={values.website}
                  onChange={(event) => update("website", event.target.value)}
                  placeholder="https://"
                  type="url"
                  aria-invalid={!!errors.website}
                />
              </DashboardField>
            </div>
            <h3 className="dashboard-subheading">Images</h3>
            <div className="dashboard-form-grid">
              <DashboardField
                label="Avatar"
                optional
                hint={available ? "PNG, JPG, WebP or GIF; up to 5 MB." : "PNG, JPG, WebP or GIF; up to 5 MB. Preview only."}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(event) => file("avatarUrl", event.target.files)}
                />
              </DashboardField>
              <DashboardField
                label="Cover image"
                optional
                hint={available ? "Optional. PNG, JPG, WebP or GIF; up to 5 MB." : "Optional. Preview only until storage is connected."}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(event) => file("coverUrl", event.target.files)}
                />
              </DashboardField>
            </div>
            <h3 className="dashboard-subheading">Social links</h3>
            <div className="dashboard-form-grid">
              {(
                [
                  ["x", "X"],
                  ["linkedin", "LinkedIn"],
                  ["github", "GitHub"],
                ] as const
              ).map(([key, label]) => (
                <DashboardField
                  key={key}
                  label={label}
                  optional
                  error={errors[key]}
                >
                  <input
                    name={key}
                    value={values[key]}
                    onChange={(event) => update(key, event.target.value)}
                    placeholder="https://"
                    type="url"
                    aria-invalid={!!errors[key]}
                  />
                </DashboardField>
              ))}
            </div>
            <h3 className="dashboard-subheading">Profile visibility</h3>
            <p>Choose which optional details are shown publicly.</p>
            <div className="dashboard-checkboxes">
              {(
                [
                  ["showLocation", "Show location"],
                  ["showWebsite", "Show website"],
                  ["showSocials", "Show social links"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={values[key]}
                    onChange={(event) => update(key, event.target.checked)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div className="dashboard-form-actions">
            <span>
              <UserRound size={16} aria-hidden="true" />
              Email and security stay private.
            </span>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <LoaderCircle
                  size={17}
                  className="dashboard-spin"
                  aria-hidden="true"
                />
              ) : (
                <Save size={17} aria-hidden="true" />
              )}
              Save profile
            </Button>
          </div>
        </form>
        <aside className="dashboard-editor-preview">
          <DashboardCard
            title="Live preview"
            description="A preview of how people could see your profile."
          >
            <div className="dashboard-profile-preview">
              <div className="dashboard-profile-cover">
                {values.coverUrl ? (
                  <Image
                    src={values.coverUrl}
                    alt="Cover preview"
                    width={400}
                    height={115}
                    unoptimized
                  />
                ) : (
                  <ImagePlus size={26} aria-hidden="true" />
                )}
              </div>
              <div className="dashboard-profile-preview-body">
                <span className="dashboard-profile-avatar">
                  {values.avatarUrl ? (
                    <Image
                      src={values.avatarUrl}
                      alt="Avatar preview"
                      width={64}
                      height={64}
                      unoptimized
                    />
                  ) : values.name ? (
                    dashboardInitials(values.name)
                  ) : (
                    <UserRound size={28} aria-hidden="true" />
                  )}
                </span>
                <h3>{values.name || "Your name"}</h3>
                <p>{values.username ? `@${values.username}` : "@yourname"}</p>
                <p>
                  {values.bio ||
                    "A little about who you are and what you’re building."}
                </p>
                {values.location && values.showLocation && (
                  <small>{values.location}</small>
                )}
                {values.website && values.showWebsite && (
                  <small>
                    <Globe size={14} aria-hidden="true" />
                    {values.website}
                  </small>
                )}
                {values.showSocials &&
                  (values.x || values.linkedin || values.github) && (
                    <small>
                      Social links are shown on your public profile.
                    </small>
                  )}
              </div>
            </div>
          </DashboardCard>
          <p className="dashboard-preview-note">
            <UserRound size={17} aria-hidden="true" />
            The preview is local and does not publish your profile.
          </p>
        </aside>
      </div>
    </>
  );
}
