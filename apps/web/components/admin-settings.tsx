"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Globe2,
  KeyRound,
  Save,
  ShieldCheck,
} from "lucide-react";
import { advertisingConfig, categories, founder, SITE } from "@/lib/config";
import { advertisingPriceLabel } from "@/lib/pricing";
import {
  adminDescriptions,
  adminSettingsTabs,
  validateAllocation,
  type AdminData,
  type AdminSettingsTab,
} from "@/lib/admin";
import {
  AdminActionDialog,
  AdminBadge,
  AdminButton,
  AdminNotice,
  AdminPageHeader,
  AdminPanel,
  type AdminActionRequest,
} from "@/components/admin-ui";

const providers = [
  {
    name: "Supabase",
    description: "PostgreSQL, Auth and Storage",
    href: "https://supabase.com/dashboard",
  },
  {
    name: "Dodo Payments",
    description: "Checkout, payments and subscriptions",
    href: "https://app.dodopayments.com/",
  },
  {
    name: "OpenAI",
    description: "Structured AI processing",
    href: "https://platform.openai.com/",
  },
  {
    name: "Resend",
    description: "Transactional email",
    href: "https://resend.com/",
  },
  {
    name: "Vercel",
    description: "Application hosting",
    href: "https://vercel.com/dashboard",
  },
  {
    name: "GitHub",
    description: "Source and deployment workflows",
    href: "https://github.com/sutarorg/orindlecom",
  },
];

export function AdminSettings({ data }: { data: AdminData }) {
  const [tab, setTab] = useState<AdminSettingsTab>("General");
  const [request, setRequest] = useState<AdminActionRequest | null>(null);
  const connected=data.settings!==undefined;
  const general=(data.settings?.general??{}) as Record<string,unknown>;
  const allocation=(data.settings?.advertising??{}) as Record<string,unknown>;
  const savedFlags=(data.settings?.flags??{}) as Record<string,unknown>;
  const [name, setName] = useState(typeof general.name==="string"?general.name:SITE.name);
  const [url, setUrl] = useState(typeof general.url==="string"?general.url:SITE.url);
  const [contact, setContact] = useState(typeof general.contact==="string"?general.contact:SITE.email);
  const [founderName, setFounderName] = useState(typeof general.founderName==="string"?general.founderName:founder.name);
  const [founderUsername, setFounderUsername] = useState(typeof general.founderUsername==="string"?general.founderUsername:founder.username);
  const [founderBio, setFounderBio] = useState(typeof general.founderBio==="string"?general.founderBio:founder.bio);
  const [sidebar, setSidebar] = useState(
    typeof allocation.sidebar==="number" ? String(allocation.sidebar) : advertisingConfig.sidebarAllocation === null ? "" : String(advertisingConfig.sidebarAllocation),
  );
  const [spotlight, setSpotlight] = useState(
    typeof allocation.spotlight==="number" ? String(allocation.spotlight) : advertisingConfig.spotlightAllocation === null ? "" : String(advertisingConfig.spotlightAllocation),
  );
  const [error, setError] = useState("");
  const [flags, setFlags] = useState({
    newsletter: savedFlags.newsletter===true,
    crawler: savedFlags.crawler===true,
    searchConsole: savedFlags.searchConsole===true,
  });
  function save() {
    if (tab === "Advertising") {
      const allocation = validateAllocation(
        sidebar,
        spotlight,
        data.campaigns.filter(
          (campaign) =>
            campaign.type === "sidebar" &&
            campaign.entitled &&
            campaign.status !== "ended",
        ).length,
        data.campaigns.filter(
          (campaign) =>
            campaign.type === "spotlight" &&
            campaign.entitled &&
            campaign.status !== "ended",
        ).length,
      );
      if (allocation.error) {
        setError(allocation.error);
        return;
      }
    }
    setError("");
    setRequest({
      title: `Save ${tab.toLowerCase()} settings`,
      action: "Save",
      resource: `settings: ${tab}`,
      metadata:
        tab === "General"
          ? { name, url, contact, founderName, founderUsername, founderBio }
          : tab === "Advertising"
            ? { sidebar, spotlight }
            : { flags },
      description: connected
        ? "This is an audited configuration change. It will be saved only after server-side authorization."
        : "This is an audited configuration change. It is not connected yet; nothing will be saved or applied.",
    });
  }
  return (
    <>
      <AdminPageHeader
        eyebrow="OPERATIONS / ADMIN"
        title="Settings"
        description={adminDescriptions.settings}
        actions={
          tab === "Providers" ? (
            <AdminBadge>Read only</AdminBadge>
          ) : (
            <AdminButton variant="primary" onClick={save}>
              <Save size={17} aria-hidden="true" />
              Save changes
            </AdminButton>
          )
        }
      />
      <div
        className="admin-settings-tabs"
        role="tablist"
        aria-label="Settings sections"
      >
        {adminSettingsTabs.map((item) => (
          <button
            key={item}
            id={`admin-settings-tab-${item.replaceAll(" ", "-")}`}
            type="button"
            role="tab"
            aria-selected={tab === item}
            aria-controls="admin-settings-panel"
            tabIndex={tab === item ? 0 : -1}
            className={tab === item ? "active" : ""}
            onClick={() => {
              setTab(item);
              setError("");
            }}
            onKeyDown={(event) => {
              const index = adminSettingsTabs.indexOf(item);
              const next =
                event.key === "ArrowRight"
                  ? (index + 1) % adminSettingsTabs.length
                  : event.key === "ArrowLeft"
                    ? (index - 1 + adminSettingsTabs.length) %
                      adminSettingsTabs.length
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? adminSettingsTabs.length - 1
                        : null;
              if (next !== null) {
                event.preventDefault();
                const target = adminSettingsTabs[next];
                setTab(target);
                setError("");
                document
                  .getElementById(
                    `admin-settings-tab-${target.replaceAll(" ", "-")}`,
                  )
                  ?.focus();
              }
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div
        className="admin-settings-content"
        id="admin-settings-panel"
        role="tabpanel"
        aria-labelledby={`admin-settings-tab-${tab.replaceAll(" ", "-")}`}
      >
        {tab === "General" && (
          <>
            <AdminPanel
              title="Site & brand"
              description="Public identity and contact configuration."
            >
              <div className="admin-settings-grid">
                <label className="admin-field">
                  <span>Site name</span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Site URL</span>
                  <input
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Contact email</span>
                  <input
                    type="email"
                    value={contact}
                    onChange={(event) => setContact(event.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Founder name</span>
                  <input
                    value={founderName}
                    onChange={(event) => setFounderName(event.target.value)}
                  />
                </label>
              </div>
            </AdminPanel>
            <AdminPanel
              title="Founder profile"
              description="Public founder identity and biography."
            >
              <div className="admin-settings-grid">
                <label className="admin-field">
                  <span>Founder username</span>
                  <input
                    value={founderUsername}
                    onChange={(event) => setFounderUsername(event.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Founder biography</span>
                  <textarea
                    value={founderBio}
                    onChange={(event) => setFounderBio(event.target.value)}
                    rows={3}
                  />
                </label>
              </div>
            </AdminPanel>
            <AdminPanel
              title="Categories"
              description="The configured category list is static seed data, not product data."
              action={<AdminBadge>{categories.length} categories</AdminBadge>}
            >
              <div className="admin-category-list">
                {categories.map((category) => (
                  <span key={category.slug}>{category.name}</span>
                ))}
              </div>
            </AdminPanel>
            <AdminPanel
              title="Launch week"
              description="The launch cycle is derived from the UTC week; it is not a manually seeded event."
            >
              <div className="admin-settings-grid">
                <div className="admin-setting-value">
                  <span>Week boundary</span>
                  <strong>Monday, 00:00 UTC</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Public launch cycle</span>
                  <strong>Calculated from the current UTC date</strong>
                </div>
              </div>
            </AdminPanel>
          </>
        )}
        {tab === "Advertising" && (
          <>
            <AdminPanel
              title="Campaign capacity"
              description="The total cap applies across Sidebar and Spotlight, not to physical slots."
            >
              <div className="admin-settings-grid">
                <div className="admin-setting-value">
                  <span>Total active / bookable cap</span>
                  <strong>20 campaigns</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Physical slots</span>
                  <strong>8 Sidebar + 3 Spotlight</strong>
                </div>
                <label className="admin-field">
                  <span>Sidebar allocation</span>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={sidebar}
                    onChange={(event) => setSidebar(event.target.value)}
                    placeholder="Not set"
                  />
                </label>
                <label className="admin-field">
                  <span>Spotlight allocation</span>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={spotlight}
                    onChange={(event) => setSpotlight(event.target.value)}
                    placeholder="Not set"
                  />
                </label>
              </div>
              {error && (
                <p className="admin-error" role="alert">
                  {error}
                </p>
              )}
              <p className="admin-panel-note">
                <ShieldCheck size={16} aria-hidden="true" />
                The sum must be 20 or fewer, and existing paid campaigns are
                protected.
              </p>
            </AdminPanel>
            <AdminPanel
              title="Advertising prices & rotation"
              description="Configured prices and scheduling rules."
            >
              <div className="admin-settings-grid">
                <div className="admin-setting-value">
                  <span>Sidebar</span>
                  <strong>{advertisingPriceLabel("sidebar")}</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Spotlight</span>
                  <strong>{advertisingPriceLabel("spotlight")}</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Rotation</span>
                  <strong>5,000 milliseconds</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Pool behavior</span>
                  <strong>Separate, equal opportunity, no duplicates</strong>
                </div>
              </div>
            </AdminPanel>
          </>
        )}
        {tab === "Providers" && (
          <AdminPanel
            title="Provider configuration"
            description={connected ? "Configuration is shown without exposing secrets. Configured does not verify a live connection. No API keys, secrets or credentials are displayed." : "Status is not connected. No API keys, secrets or credentials are displayed."}
            action={<KeyRound size={21} aria-hidden="true" />}
          >
            <div className="admin-providers">
              {providers.map((provider) => (
                <div key={provider.name}>
                  <span className="admin-provider-icon">
                    <Globe2 size={21} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{provider.name}</strong>
                    <small>{provider.description}</small>
                  </div>
                  <AdminBadge tone={data.integrations?.[provider.name] ? "green" : "yellow"} dot>
                    {data.integrations?.[provider.name] ? "Configured" : connected ? "Not configured" : "Not connected"}
                  </AdminBadge>
                  <a
                    href={provider.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${provider.name}`}
                  >
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </AdminPanel>
        )}
        {tab === "SEO & flags" && (
          <>
            <AdminPanel
              title="SEO configuration"
              description="No Search Console or indexing status is invented."
            >
              <div className="admin-settings-grid">
                <div className="admin-setting-value">
                  <span>Search Console</span>
                  <strong>Not connected</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Admin indexing</span>
                  <strong>noindex, nofollow</strong>
                </div>
                <div className="admin-setting-value">
                  <span>Public sitemap</span>
                  <strong>
                    <a href="/sitemap.xml" target="_blank" rel="noreferrer">
                      View sitemap <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </strong>
                </div>
              </div>
            </AdminPanel>
            <AdminPanel
              title="Feature flags"
              description={connected ? "Flags are saved as operational preferences; provider credentials and external setup are still required." : "Flags are disconnected; toggling them does not enable a service."}
            >
              <div className="admin-flags">
                {[
                  {
                    key: "newsletter",
                    title: "Newsletter",
                    text: "Resend email delivery",
                  },
                  {
                    key: "crawler",
                    title: "Crawler",
                    text: "Separate Chromium worker",
                  },
                  {
                    key: "searchConsole",
                    title: "Search Console",
                    text: "Verified ownership required",
                  },
                ].map((flag) => (
                  <label key={flag.key}>
                    <span>
                      <strong>{flag.title}</strong>
                      <small>{flag.text}</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={flags[flag.key as keyof typeof flags]}
                      onChange={(event) =>
                        setFlags({ ...flags, [flag.key]: event.target.checked })
                      }
                    />
                  </label>
                ))}
              </div>
            </AdminPanel>
          </>
        )}
      </div>
      <AdminNotice title="Audited configuration">
        All configuration changes require a reason and server-side
        authorization. Secrets are never displayed; no change is saved by this
        frontend without a confirmed server response.
      </AdminNotice>
      <AdminActionDialog request={request} onClose={() => setRequest(null)} />
    </>
  );
}
