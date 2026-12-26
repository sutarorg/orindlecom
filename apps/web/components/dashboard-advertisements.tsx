"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Eye,
  Megaphone,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DashboardCard,
  DashboardConfirm,
  DashboardEmpty,
  DashboardField,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import {
  dashboardCtr,
  dashboardCurrency,
  dashboardDate,
  dashboardNumber,
} from "@/lib/dashboard";
import type { DashboardCampaign } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";
import { formatAdvertisingPrice } from "@/lib/pricing";

export function DashboardAdvertisements({
  campaigns,
}: {
  campaigns: DashboardCampaign[];
}) {
  return (
    <>
      <DashboardPageHeading
        eyebrow="GROW WITH INTENTION"
        title="My advertisements"
        description="Manage the creative and performance of your campaigns."
        actions={
          <Link href="/advertise" className="button button-primary">
            <Megaphone size={17} aria-hidden="true" />
            Explore advertising
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <DashboardCard
        title="Campaigns"
        description="Placement type and price are fixed by the subscription; creative edits don’t change them."
      >
        {campaigns.length ? (
          <div className="dashboard-campaigns">
            {campaigns.map((campaign) => (
              <article key={campaign.id}>
                <div className="dashboard-campaign-creative">
                  <span>
                    {campaign.logoUrl ? (
                      <Image
                        src={campaign.logoUrl}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                      />
                    ) : (
                      <Megaphone size={27} aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <h3>{campaign.name}</h3>
                    <p>{campaign.pitch}</p>
                    <small>
                      {campaign.placement === "sidebar"
                        ? "Sidebar"
                        : "Spotlight"}{" "}
                      · {campaign.status}
                    </small>
                  </div>
                </div>
                <dl>
                  <div>
                    <dt>Price</dt>
                    <dd>{dashboardCurrency(campaign.price)}/mo</dd>
                  </div>
                  <div>
                    <dt>Viewable impressions</dt>
                    <dd>{dashboardNumber(campaign.impressions)}</dd>
                  </div>
                  <div>
                    <dt>Clicks</dt>
                    <dd>{dashboardNumber(campaign.clicks)}</dd>
                  </div>
                  <div>
                    <dt>CTR</dt>
                    <dd>
                      {dashboardCtr(campaign.clicks, campaign.impressions)}
                    </dd>
                  </div>
                  <div>
                    <dt>Renewal</dt>
                    <dd>{dashboardDate(campaign.renewal)}</dd>
                  </div>
                </dl>
                <div className="dashboard-campaign-actions">
                  <CampaignEditor campaign={campaign} />
                  <CampaignPreview campaign={campaign} />
                  <Link
                    href="/dashboard/analytics?scope=campaigns"
                    className="button button-outline"
                  >
                    <BarChart3 size={16} aria-hidden="true" />
                    View analytics
                  </Link>
                  <DashboardConfirm
                    title="Manage this subscription?"
                    description="Changes require a confirmed subscription and will not take effect unless the billing service confirms them."
                    button="Manage subscription"
                    confirm="Confirm management request"
                    action={() =>
                      dashboardService.manageSubscription(campaign.id, false)
                    }
                  />
                  <DashboardConfirm
                    title="Cancel this subscription?"
                    description="Cancellation takes effect at the end of the confirmed billing period. Nothing changes unless the billing service confirms it."
                    button="Cancel subscription"
                    confirm="Cancel at period end"
                    action={() =>
                      dashboardService.manageSubscription(campaign.id, true)
                    }
                  />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <DashboardEmpty
            icon={Megaphone}
            title="No advertisements to show"
            description={`No campaigns are connected to this account. Sidebar is ${formatAdvertisingPrice("sidebar")}/month and Spotlight is ${formatAdvertisingPrice("spotlight")}/month per campaign; placement and price stay separate.`}
            action="Explore advertising"
            href="/advertise"
          />
        )}
      </DashboardCard>
      <div className="dashboard-bottom-note">
        <span>
          <Eye size={17} aria-hidden="true" />
          Viewability is not a scheduled display.
        </span>
        <p>Campaign metrics appear only when confirmed analytics exist.</p>
        <Link href="/advertise" className="text-link">
          How advertising works
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

function CampaignPreview({ campaign }: { campaign: DashboardCampaign }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="button button-outline">
          <Eye size={16} aria-hidden="true" />
          Preview creative
        </button>
      </DialogTrigger>
      <DialogContent className="dashboard-dialog">
        <DialogTitle>Creative preview</DialogTitle>
        <DialogDescription>
          This is a preview of your saved creative. It does not change placement
          or price.
        </DialogDescription>
        <div className="dashboard-campaign-creative">
          <span>
            {campaign.logoUrl ? (
              <Image
                src={campaign.logoUrl}
                alt=""
                width={48}
                height={48}
                unoptimized
              />
            ) : (
              <Megaphone size={27} aria-hidden="true" />
            )}
          </span>
          <div>
            <h3>{campaign.name}</h3>
            <p>{campaign.pitch}</p>
            <small>
              {campaign.placement === "sidebar" ? "Sidebar" : "Spotlight"} ·{" "}
              {dashboardCurrency(campaign.price)}/month
            </small>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CampaignEditor({ campaign }: { campaign: DashboardCampaign }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(campaign.name);
  const [pitch, setPitch] = useState(campaign.pitch);
  const [url, setUrl] = useState(campaign.url ?? "");
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const notify = useDashboardFeedback();
  async function save() {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    try {
      const result = await dashboardService.updateCampaign(campaign.id, {
        name,
        pitch,
        url,
      });
      if (!result.ok) notify({ message: result.message });
      else {
        notify({ message: "Creative updated.", tone: "success" });
        setOpen(false);
      }
    } catch {
      notify({
        message:
          "We couldn’t update that creative. Your changes are still here.",
        tone: "error",
      });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="button button-outline">
          <Pencil size={16} aria-hidden="true" />
          Edit creative
        </button>
      </DialogTrigger>
      <DialogContent className="dashboard-dialog">
        <DialogTitle>Edit creative</DialogTitle>
        <DialogDescription>
          Placement: {campaign.placement}. Monthly price:{" "}
          {dashboardCurrency(campaign.price)}. These fields can’t be changed
          here.
        </DialogDescription>
        <DashboardField label="Campaign name">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
          />
        </DashboardField>
        <DashboardField label="Pitch">
          <textarea
            value={pitch}
            onChange={(event) => setPitch(event.target.value)}
            rows={3}
            maxLength={160}
          />
        </DashboardField>
        <DashboardField label="Destination URL">
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            type="url"
          />
        </DashboardField>
        <div className="dashboard-dialog-actions">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button disabled={pending} onClick={() => void save()}>
            Save creative
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
