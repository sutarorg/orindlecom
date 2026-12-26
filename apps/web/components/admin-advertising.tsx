"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Clock3,
  ExternalLink,
  Image as ImageIcon,
  Info,
  LayoutPanelLeft,
  Megaphone,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  adminInventory,
  adminDateTime,
  adminDescriptions,
  campaignActionAllowed,
  filterAdminRows,
  validateAllocation,
  type AdminCampaign,
  type AdminData,
} from "@/lib/admin";
import { advertisingConfig } from "@/lib/config";
import { formatAdvertisingPrice } from "@/lib/pricing";
import { normalizeWebsite } from "@/lib/advertising";
import { scheduleCampaigns } from "@/lib/ads";
import {
  AdminActionDialog,
  AdminBadge,
  AdminButton,
  AdminEmpty,
  AdminNotice,
  AdminPageHeader,
  AdminPanel,
  AdminSearch,
  AdminSelect,
  AdminTable,
  type AdminActionRequest,
} from "@/components/admin-ui";

const slotNames = { sidebar: "Sidebar", spotlight: "Spotlight" } as const;

export function AdminInventory({ data }: { data: AdminData }) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("all");
  const [request, setRequest] = useState<AdminActionRequest | null>(null);
  const [allocation, setAllocation] = useState(false);
  const connected=data.settings!==undefined;
  const saved=(data.settings?.advertising??{}) as Record<string,unknown>;
  const [sidebar, setSidebar] = useState(
    typeof saved.sidebar==="number" ? String(saved.sidebar) : advertisingConfig.sidebarAllocation === null ? "" : String(advertisingConfig.sidebarAllocation),
  );
  const [spotlight, setSpotlight] = useState(
    typeof saved.spotlight==="number" ? String(saved.spotlight) : advertisingConfig.spotlightAllocation === null ? "" : String(advertisingConfig.spotlightAllocation),
  );
  const [allocationError, setAllocationError] = useState("");
  const filtered = adminInventory.filter(
    (slot) =>
      (family === "all" || slot.family === family) &&
      slot.id.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const campaigns = data.campaigns.map((campaign) => ({
    ...campaign,
    name: campaign.name,
    pitch: campaign.description ?? campaign.headline ?? "",
    url: campaign.url,
    type: campaign.type,
    status: campaign.status,
    startsAt: campaign.startsAt,
    endsAt: campaign.endsAt,
  }));
  const sidebarSlots = adminInventory
    .filter((slot) => slot.family === "sidebar")
    .map((slot) => ({ id: slot.id, type: slot.family, index: slot.index }));
  const spotlightSlots = adminInventory
    .filter((slot) => slot.family === "spotlight")
    .map((slot) => ({ id: slot.id, type: slot.family, index: slot.index }));
  const scheduled = [
    ...scheduleCampaigns(campaigns, sidebarSlots, "sidebar", 0),
    ...scheduleCampaigns(campaigns, spotlightSlots, "spotlight", 0),
  ];
  const protectedSidebar = data.campaigns.filter(
    (campaign) =>
      campaign.type === "sidebar" &&
      campaign.entitled &&
      campaign.status !== "ended",
  ).length;
  const protectedSpotlight = data.campaigns.filter(
    (campaign) =>
      campaign.type === "spotlight" &&
      campaign.entitled &&
      campaign.status !== "ended",
  ).length;
  function save() {
    const result = validateAllocation(
      sidebar,
      spotlight,
      protectedSidebar,
      protectedSpotlight,
    );
    if (result.error) {
      setAllocationError(result.error);
      return;
    }
    setAllocationError("");
    setAllocation(false);
    setRequest({
      title: "Save allocation",
      action: "Save",
      resource: "advertising allocation",
      metadata: { sidebar: result.sidebar, spotlight: result.spotlight },
      description: connected
        ? "The combined campaign cap is 20. Changes are audited and cannot reduce below paid campaigns."
        : "The combined campaign cap is 20. Changes are audited and cannot reduce below paid campaigns; configuration is not connected yet.",
    });
  }
  return (
    <>
      <AdminPageHeader
        eyebrow="MONETIZATION / ADMIN"
        title="Advertisements"
        description={adminDescriptions.advertisements}
        actions={
          <AdminButton href="/admin/campaigns">
            <Megaphone size={17} aria-hidden="true" />
            Manage campaigns
          </AdminButton>
        }
      />
      <div className="admin-ad-summary">
        <div>
          <span>
            <LayoutPanelLeft size={21} aria-hidden="true" />
            Physical slots
          </span>
          <strong>
            11 <small>8 Sidebar + 3 Spotlight</small>
          </strong>
        </div>
        <div>
          <span>
            <Megaphone size={21} aria-hidden="true" />
            Active / bookable cap
          </span>
          <strong>
            20 <small>across both formats</small>
          </strong>
        </div>
        <div>
          <span>
            <Clock3 size={21} aria-hidden="true" />
            Rotation interval
          </span>
          <strong>
            5,000 <small>milliseconds</small>
          </strong>
        </div>
      </div>
      <div className="admin-ad-grid">
        <AdminPanel
          title="Campaign allocation"
          description="Configure the split across Sidebar and Spotlight."
          action={
            <AdminButton onClick={() => setAllocation(true)}>
              <Settings size={16} aria-hidden="true" />
              Configure
            </AdminButton>
          }
        >
          <div className="admin-allocation">
            <div>
              <span>Sidebar</span>
              <strong>
                {typeof saved.sidebar === "number" ? saved.sidebar : advertisingConfig.sidebarAllocation ?? "Not set"}
              </strong>
            </div>
            <div>
              <span>Spotlight</span>
              <strong>
                {typeof saved.spotlight === "number" ? saved.spotlight : advertisingConfig.spotlightAllocation ?? "Not set"}
              </strong>
            </div>
            <div>
              <span>Combined maximum</span>
              <strong>20</strong>
            </div>
          </div>
          <p className="admin-panel-note">
            <ShieldCheck size={16} aria-hidden="true" />
            Paid campaigns are protected from allocation reductions.
          </p>
        </AdminPanel>
        <AdminPanel
          title="Monthly plans"
          description="Prices are per campaign, not per physical slot."
        >
          <div className="admin-pricing">
            <div>
              <span>
                <LayoutPanelLeft size={18} aria-hidden="true" />
                Sidebar
              </span>
              <strong>
                {formatAdvertisingPrice("sidebar")} <small>/ month</small>
              </strong>
            </div>
            <div>
              <span>
                <Sparkles size={18} aria-hidden="true" />
                Spotlight
              </span>
              <strong>
                {formatAdvertisingPrice("spotlight")} <small>/ month</small>
              </strong>
            </div>
          </div>
          <p className="admin-panel-note">
            <Info size={16} aria-hidden="true" />
            Availability requires a connected backend and verified entitlement.
          </p>
        </AdminPanel>
      </div>
      <AdminPanel
        title="Display inventory"
        description="Exactly 11 physical positions. The current campaign is determined by the separate rotation pools."
        action={<AdminBadge>11 slots</AdminBadge>}
      >
        <div className="admin-table-toolbar">
          <AdminSearch
            value={query}
            onChange={setQuery}
            placeholder="Search slot ID…"
          />
          <AdminSelect
            value={family}
            onChange={setFamily}
            options={[
              { value: "all", label: "All families" },
              { value: "sidebar", label: "Sidebar" },
              { value: "spotlight", label: "Spotlight" },
            ]}
            label="Filter slot family"
          />
        </div>
        <AdminTable
          caption="Display inventory"
          columns={[
            "Slot ID",
            "Family",
            "Current campaign",
            "Eligibility",
            "Availability",
            "Last display",
            "Impressions",
            "Clicks",
          ]}
          count={filtered.length}
          noun="slots"
          minWidth={850}
          empty={
            <AdminEmpty
              title="No matching slots"
              description="Try another slot ID or clear the family filter."
              icon="search"
            />
          }
        >
          {filtered.length
            ? filtered.map((slot) => {
                const campaign = scheduled[adminInventory.indexOf(slot)];
                return (
                  <tr key={slot.id}>
                    <td>
                      <strong>{slot.id}</strong>
                    </td>
                    <td>
                      <AdminBadge
                        tone={
                          slot.family === "spotlight" ? "yellow" : "neutral"
                        }
                      >
                        {slotNames[slot.family]}
                      </AdminBadge>
                    </td>
                    <td>{campaign?.name ?? "—"}</td>
                    <td>
                      <AdminBadge>
                        {campaign ? "Eligible" : connected ? "No campaign" : "Not connected"}
                      </AdminBadge>
                    </td>
                    <td>
                      <span className="admin-muted">
                        {campaign ? "In rotation" : "Not connected"}
                      </span>
                    </td>
                    <td>
                      {adminDateTime(data.slotMetrics[slot.id]?.lastDisplay)}
                    </td>
                    <td>{data.slotMetrics[slot.id]?.impressions ?? "—"}</td>
                    <td>{data.slotMetrics[slot.id]?.clicks ?? "—"}</td>
                  </tr>
                );
              })
            : undefined}
        </AdminTable>
      </AdminPanel>
      <AdminNotice title="Scheduling and viewability">
        Sidebar and Spotlight rotate separately every 5,000 ms with
        deterministic equal opportunity and no simultaneous duplicates.
        Scheduled displays are not the same as viewable impressions.
      </AdminNotice>
      <AdminActionDialog request={request} onClose={() => setRequest(null)} />
      <Dialog open={allocation} onOpenChange={setAllocation}>
        <DialogContent className="admin-dialog">
          <DialogTitle>Configure campaign allocation</DialogTitle>
          <DialogDescription>
            The total must be 20 or fewer. Clear both fields to leave allocation
            unset; existing paid campaigns are protected.
          </DialogDescription>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Sidebar campaigns</span>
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
              <span>Spotlight campaigns</span>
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
          {allocationError && (
            <p className="admin-error" role="alert">
              {allocationError}
            </p>
          )}
          <div className="admin-dialog-actions">
            <AdminButton onClick={() => setAllocation(false)}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" onClick={save}>
              <Check size={16} aria-hidden="true" />
              Continue
            </AdminButton>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AdminCampaigns({ data }: { data: AdminData }) {
  const connected=data.settings!==undefined;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [family, setFamily] = useState("all");
  const [request, setRequest] = useState<AdminActionRequest | null>(null);
  const [inspect, setInspect] = useState<AdminCampaign | null>(null);
  const [urlDialog, setUrlDialog] = useState(false);
  const [url, setUrl] = useState("");
  const [urlResult, setUrlResult] = useState("");
  const [replacement, setReplacement] = useState("");
  const [replacementError, setReplacementError] = useState("");
  const rows = filterAdminRows(data.campaigns, query, status, [
    "name",
    "owner",
    "id",
  ]).filter((campaign) => family === "all" || campaign.type === family);
  const action = (
    campaign: AdminCampaign,
    label: string,
    destructive = false,
  ) => {
    setInspect(null);
    setRequest({
      title: `${label} campaign`,
      action: label,
      resource: "campaign",
      resourceId: campaign.id,
      destructive,
      description:
        "Campaign actions require verified entitlement and an audited server-side change. No campaign will be activated manually by this frontend.",
    });
  };
  return (
    <>
      <AdminPageHeader
        eyebrow="MONETIZATION / ADMIN"
        title="Campaigns"
        description={adminDescriptions.campaigns}
        actions={
          <AdminButton href="/admin/advertisements">
            <LayoutPanelLeft size={17} aria-hidden="true" />
            Display inventory
          </AdminButton>
        }
      />
      <div className="admin-record-summary">
        <div>
          <span>Total campaigns</span>
          <strong>{data.campaigns.length}</strong>
        </div>
        <div>
          <span>Active</span>
          <strong>
            {
              data.campaigns.filter((campaign) => campaign.status === "active")
                .length
            }
          </strong>
        </div>
        <div>
          <span>Paused</span>
          <strong>
            {
              data.campaigns.filter((campaign) => campaign.status === "paused")
                .length
            }
          </strong>
        </div>
        <div>
          <span>Entitlement</span>
          <strong>
            <AdminBadge tone={connected ? "green" : "yellow"} dot>
              {connected ? "Server verified" : "Not connected"}
            </AdminBadge>
          </strong>
        </div>
      </div>
      <AdminPanel
        title="All campaigns"
        description="Campaigns are separate from physical display slots and are never activated manually."
        action={<AdminBadge>{rows.length} campaigns</AdminBadge>}
      >
        <div className="admin-table-toolbar">
          <AdminSearch
            value={query}
            onChange={setQuery}
            placeholder="Search campaigns…"
          />
          <AdminSelect
            value={status}
            onChange={setStatus}
            options={["all", "active", "paused", "ended"]}
            label="Filter campaign status"
          />
          <AdminSelect
            value={family}
            onChange={setFamily}
            options={[
              { value: "all", label: "All formats" },
              { value: "sidebar", label: "Sidebar" },
              { value: "spotlight", label: "Spotlight" },
            ]}
            label="Filter campaign family"
          />
        </div>
        <AdminTable
          caption="Campaigns"
          columns={[
            "Campaign / owner",
            "Format",
            "Status",
            "Entitlement",
            "Subscription",
            "Scheduled",
            "Impressions",
            "Clicks",
            "Actions",
          ]}
          count={rows.length}
          noun="campaigns"
          minWidth={950}
          empty={
            <AdminEmpty
              title={
                query || status !== "all" || family !== "all"
                  ? "No matching campaigns"
                  : "No campaigns yet"
              }
              description="Campaigns will appear when the advertising service and verified payments are connected."
              icon="search"
            />
          }
        >
          {rows.length
            ? rows.map((campaign) => (
                <tr key={campaign.id}>
                  <td>
                    <strong>{campaign.name}</strong>
                    <small>{campaign.owner}</small>
                  </td>
                  <td>{slotNames[campaign.type]}</td>
                  <td>
                    <AdminBadge
                      tone={
                        campaign.status === "active"
                          ? "green"
                          : campaign.status === "paused"
                            ? "yellow"
                            : "neutral"
                      }
                    >
                      {campaign.status}
                    </AdminBadge>
                  </td>
                  <td>{campaign.entitled ? "Verified" : "Not verified"}</td>
                  <td>{campaign.subscriptionId ?? "—"}</td>
                  <td>{campaign.scheduled}</td>
                  <td>{campaign.impressions}</td>
                  <td>{campaign.clicks}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-row-action"
                        onClick={() => {
                          setInspect(campaign);
                          setReplacement("");
                          setReplacementError("");
                        }}
                      >
                        Inspect
                      </button>
                      {campaignActionAllowed(campaign, "pause") && (
                        <button
                          type="button"
                          className="admin-row-action"
                          onClick={() => action(campaign, "Pause")}
                        >
                          Pause
                        </button>
                      )}
                      {campaignActionAllowed(campaign, "resume") && (
                        <button
                          type="button"
                          className="admin-row-action"
                          onClick={() => action(campaign, "Resume")}
                        >
                          Resume
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            : undefined}
        </AdminTable>
      </AdminPanel>
      <div className="admin-ad-grid">
        <AdminPanel
          title="Creative tools"
          description="Inspect and validate campaign assets without changing live data."
          action={<ImageIcon size={21} aria-hidden="true" />}
        >
          <div className="admin-tools">
            <p>
              Preview real creatives from a campaign record. Replacing or
              removing a creative requires a reason and an audited change.
            </p>
            <AdminButton
              onClick={() => {
                setUrlDialog(true);
                setUrlResult("");
              }}
            >
              <ExternalLink size={17} aria-hidden="true" />
              Validate destination
            </AdminButton>
          </div>
        </AdminPanel>
        <AdminPanel
          title="Entitlement & rotation"
          description="Campaigns never override the advertising rules."
          action={<ShieldCheck size={21} aria-hidden="true" />}
        >
          <ul className="admin-rule-list">
            <li>
              <Check size={16} aria-hidden="true" />
              Only verified entitlement can activate a campaign.
            </li>
            <li>
              <Check size={16} aria-hidden="true" />
              Sidebar and Spotlight use separate pools.
            </li>
            <li>
              <Check size={16} aria-hidden="true" />
              Equal opportunity every 5,000 ms, without duplicates.
            </li>
          </ul>
        </AdminPanel>
      </div>
      <AdminActionDialog request={request} onClose={() => setRequest(null)} />
      <Dialog
        open={!!inspect}
        onOpenChange={(open) => !open && setInspect(null)}
      >
        <DialogContent className="admin-dialog">
          <DialogTitle>{inspect?.name ?? "Campaign"}</DialogTitle>
          <DialogDescription>
            Real creative, subscription and performance data only.
          </DialogDescription>
          {inspect && (
            <>
              <div className="admin-creative-preview">
                <span>SPONSORED · {slotNames[inspect.type]}</span>
                {inspect.logoUrl && (
                  <Image
                    src={inspect.logoUrl}
                    alt={`${inspect.name} logo`}
                    width={42}
                    height={42}
                    unoptimized
                  />
                )}
                <strong>{inspect.headline ?? inspect.name}</strong>
                <p>
                  {inspect.description ?? "No creative description available."}
                </p>
                {inspect.url && (
                  <a
                    href={normalizeWebsite(inspect.url) ?? undefined}
                    target="_blank"
                    rel="sponsored noreferrer"
                  >
                    Visit <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
              <dl className="admin-detail-list">
                <div>
                  <dt>Owner</dt>
                  <dd>{inspect.owner}</dd>
                </div>
                <div>
                  <dt>Subscription</dt>
                  <dd>{inspect.subscriptionId ?? "—"}</dd>
                </div>
                <div>
                  <dt>Entitlement</dt>
                  <dd>{inspect.entitled ? "Verified" : "Not verified"}</dd>
                </div>
                <div>
                  <dt>Scheduled / viewable / clicks</dt>
                  <dd>
                    {inspect.scheduled} / {inspect.impressions} /{" "}
                    {inspect.clicks}
                  </dd>
                </div>
              </dl>
              <label className="admin-field">
                <span>
                  Replacement creative URL{" "}
                  <small>optional for inspection</small>
                </span>
                <input
                  type="url"
                  value={replacement}
                  onChange={(event) => {
                    setReplacement(event.target.value);
                    setReplacementError("");
                  }}
                  placeholder="https://example.com/creative.png"
                />
              </label>
              {replacementError && (
                <p className="admin-error" role="alert">
                  {replacementError}
                </p>
              )}
              <div className="admin-dialog-actions">
                <AdminButton
                  onClick={() => {
                    const normalized = normalizeWebsite(replacement);
                    if (!normalized) {
                      setReplacementError(
                        "Enter a valid HTTP or HTTPS creative URL.",
                      );
                      return;
                    }
                    setInspect(null);
                    setRequest({
                      title: "Replace creative",
                      action: "Replace creative",
                      resource: "campaign",
                      resourceId: inspect.id,
                      metadata: { creativeUrl: normalized },
                      description:
                        "Creative replacement requires an audited server-side change. Nothing is uploaded or changed by this frontend.",
                    });
                  }}
                >
                  Replace creative
                </AdminButton>
                <AdminButton
                  variant="danger"
                  onClick={() => action(inspect, "Remove creative", true)}
                >
                  Remove creative
                </AdminButton>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={urlDialog} onOpenChange={setUrlDialog}>
        <DialogContent className="admin-dialog">
          <DialogTitle>Validate a destination</DialogTitle>
          <DialogDescription>
            Checks URL format locally only. It does not contact the website or
            verify an advertising entitlement.
          </DialogDescription>
          <label className="admin-field">
            <span>Destination URL</span>
            <input
              type="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setUrlResult("");
              }}
              placeholder="https://example.com"
            />
          </label>
          {urlResult && (
            <p
              className={
                urlResult.startsWith("Valid") ? "admin-success" : "admin-error"
              }
              role="status"
            >
              {urlResult}
            </p>
          )}
          <div className="admin-dialog-actions">
            <AdminButton onClick={() => setUrlDialog(false)}>Close</AdminButton>
            <AdminButton
              variant="primary"
              onClick={() => {
                const normalized = normalizeWebsite(url);
                setUrlResult(
                  normalized
                    ? `Valid format: ${normalized}`
                    : "Enter a valid HTTP or HTTPS URL, such as https://example.com.",
                );
              }}
            >
              Validate
            </AdminButton>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
