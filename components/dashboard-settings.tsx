"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Bell,
  Info,
  KeyRound,
  LoaderCircle,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DashboardCard,
  DashboardConfirm,
  DashboardNotice,
  DashboardPageHeading,
  DashboardTabs,
  DashboardUnavailableButton,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import { dashboardPreferenceValue } from "@/lib/dashboard-service";
import type { DashboardPreferences } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";

const tabs = [
  { id: "preferences", label: "Profile preferences" },
  { id: "notifications", label: "Email & notifications" },
  { id: "security", label: "Security" },
  { id: "account", label: "Account" },
  { id: "providers", label: "Connected providers" },
];
export function DashboardSettings({
  initial,
}: {
  initial: DashboardPreferences | null;
}) {
  const [tab, setTab] = useState("preferences");
  const [values, setValues] = useState(dashboardPreferenceValue(initial));
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const notify = useDashboardFeedback();
  function update(key: keyof DashboardPreferences, value: boolean) {
    setValues((old) => ({ ...old, [key]: value }));
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    try {
      const result = await dashboardService.savePreferences(values);
      if (!result.ok) notify({ message: result.message });
      else notify({ message: "Preferences saved.", tone: "success" });
    } catch {
      notify({
        message:
          "We couldn’t save those preferences. Your choices are still here.",
        tone: "error",
      });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return (
    <>
      <DashboardPageHeading
        eyebrow="MAKE IT YOURS"
        title="Settings"
        description="Manage preferences, notifications and account controls."
      />
      <DashboardNotice>
        <strong>Your settings stay private.</strong>
        <p>
          Changes are only saved when the account service is connected. No email
          is sent or account changed from this frontend.
        </p>
      </DashboardNotice>
      <DashboardCard>
        <DashboardTabs
          tabs={tabs}
          active={tab}
          onChange={setTab}
          label="Settings sections"
          panelId="settings-panel"
          idPrefix="settings-tab"
        />
        <form onSubmit={save} className="dashboard-settings-form">
          <div
            id="settings-panel"
            role="tabpanel"
            aria-labelledby={`settings-tab-${tab}`}
            className="dashboard-tab-panel"
          >
            {tab === "preferences" && (
              <>
                <h2>Profile preferences</h2>
                <p>Choose how much of your profile is public.</p>
                <label className="dashboard-switch-row">
                  <span>
                    <UserRound size={20} aria-hidden="true" />
                    <span>
                      <strong>Public profile</strong>
                      <small>
                        Let people discover your profile and published products.
                      </small>
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={values.publicProfile}
                    onChange={(event) =>
                      update("publicProfile", event.target.checked)
                    }
                  />
                </label>
                <Link href="/dashboard/profile" className="text-link">
                  Edit public profile
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </>
            )}
            {tab === "notifications" && (
              <>
                <h2>Email &amp; notifications</h2>
                <p>
                  Manage your account email and choose the updates you actually
                  want to receive.
                </p>
                <div className="dashboard-settings-action">
                  <span>
                    <Mail size={22} aria-hidden="true" />
                    <span>
                      <strong>Email address</strong>
                      <small>No email is connected to this account.</small>
                    </span>
                  </span>
                  <DashboardUnavailableButton message="Email changes aren’t connected yet. No email was changed or sent.">
                    Change email
                  </DashboardUnavailableButton>
                </div>
                {(
                  [
                    [
                      "comments",
                      "Comments and replies",
                      "Activity on your own products.",
                    ],
                    [
                      "updates",
                      "Product updates",
                      "Updates you choose to follow.",
                    ],
                    [
                      "weekly",
                      "Weekly ORINDLE newsletter",
                      "A weekly roundup of useful independent products.",
                    ],
                    [
                      "marketing",
                      "Optional product announcements",
                      "Occasional news from ORINDLE.",
                    ],
                  ] as const
                ).map(([key, title, description]) => (
                  <label className="dashboard-switch-row" key={key}>
                    <span>
                      <Bell size={20} aria-hidden="true" />
                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={values[key]}
                      onChange={(event) => update(key, event.target.checked)}
                    />
                  </label>
                ))}
                <p className="dashboard-settings-note">
                  <Mail size={16} aria-hidden="true" />
                  Email delivery is not connected in this frontend.
                </p>
              </>
            )}
            {tab === "security" && (
              <>
                <h2>Security</h2>
                <p>Keep account credentials and recovery details private.</p>
                <div className="dashboard-settings-action">
                  <span>
                    <KeyRound size={22} aria-hidden="true" />
                    <span>
                      <strong>Password &amp; recovery</strong>
                      <small>
                        Request a password reset without exposing your account
                        details.
                      </small>
                    </span>
                  </span>
                  <Link
                    href="/forgot-password"
                    className="button button-outline"
                  >
                    Reset password
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
                <div className="dashboard-settings-action">
                  <span>
                    <ShieldCheck size={22} aria-hidden="true" />
                    <span>
                      <strong>Account security</strong>
                      <small>
                        Sessions and provider access are managed by Supabase
                        when connected.
                      </small>
                    </span>
                  </span>
                  <DashboardUnavailableButton message="Security settings aren’t connected yet. No session or account security setting was changed.">
                    Manage security
                  </DashboardUnavailableButton>
                </div>
              </>
            )}
            {tab === "account" && (
              <>
                <h2>Account</h2>
                <p>Manage your account or request deletion.</p>
                <div className="dashboard-settings-action">
                  <span>
                    <LogOut size={22} aria-hidden="true" />
                    <span>
                      <strong>Sign out</strong>
                      <small>
                        End your current session when authentication is
                        connected.
                      </small>
                    </span>
                  </span>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      const result = await dashboardService.signOut();
                      if (!result.ok) notify({ message: result.message });
                      else
                        notify({
                          message: "You’ve been signed out.",
                          tone: "success",
                        });
                    }}
                  >
                    Sign out
                  </Button>
                </div>
                <div className="dashboard-danger-zone">
                  <span>
                    <Trash2 size={22} aria-hidden="true" />
                    <span>
                      <strong>Delete account</strong>
                      <small>
                        Request deletion of your account and associated data.
                        This is destructive.
                      </small>
                    </span>
                  </span>
                  <DashboardConfirm
                    title="Request account deletion?"
                    description="This requests deletion of your account and associated data. It can’t be undone once confirmed by the service. No request is sent by this frontend."
                    button="Request deletion"
                    confirm="Confirm deletion request"
                    requireText="DELETE"
                    action={() => dashboardService.requestAccountDeletion()}
                  />
                </div>
              </>
            )}
            {tab === "providers" && (
              <>
                <h2>Connected sign-in providers</h2>
                <p>
                  Only configured providers can be connected. No provider is
                  configured in this frontend.
                </p>
                <div className="dashboard-settings-action">
                  <span>
                    <Info size={22} aria-hidden="true" />
                    <span>
                      <strong>No providers connected</strong>
                      <small>
                        Google and other providers appear only when configured
                        and available.
                      </small>
                    </span>
                  </span>
                  <Link href="/login" className="button button-outline">
                    Sign in options
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </div>
          {(tab === "preferences" || tab === "notifications") && (
            <div className="dashboard-form-actions">
              <span>
                <ShieldCheck size={16} aria-hidden="true" />
                You stay in control.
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
                Save preferences
              </Button>
            </div>
          )}
        </form>
      </DashboardCard>
    </>
  );
}
