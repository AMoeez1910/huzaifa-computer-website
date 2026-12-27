"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveSetting } from "@/app/admin/actions";
import {
  Field,
  Section,
  SelectField,
  SwitchField,
} from "@/components/admin/field";
import { CampaignPrint } from "@/components/homepage/campaign-print";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BRANDS } from "@/lib/catalog-options";
import {
  formatDay,
  getCampaignStatus,
  type Campaign,
} from "@/lib/settings-schema";

const ALL_BRANDS = "all-brands";

const STATUS_TEXT = {
  off: () => "Off. Visitors do not see this offer.",
  scheduled: (c: Campaign) => `Starts on ${formatDay(c.startsOn)}.`,
  live: (c: Campaign) => `On the website now, until ${formatDay(c.endsOn)}.`,
  ended: (c: Campaign) => `Ended on ${formatDay(c.endsOn)}.`,
};

export function CampaignForm({ initial }: { initial: Campaign }) {
  const [saved, setSaved] = useState(initial);
  const [campaign, setCampaign] = useState(initial);
  const [isSaving, startSaving] = useTransition();
  const set = (change: Partial<Campaign>) =>
    setCampaign((current) => ({ ...current, ...change }));

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startSaving(async () => {
      const result = await saveSetting("campaign", campaign);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setSaved(campaign);
      toast.success("Offer saved");
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl">Offers</h1>
          <p className="mt-1 text-muted-foreground">
            {STATUS_TEXT[getCampaignStatus(saved)](saved)}
          </p>
        </div>
        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save offer"}
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <Section title="When it shows">
            <SwitchField
              id="enabled"
              label="Show this offer"
              hint="It appears only between the two dates."
              checked={campaign.enabled}
              onChange={(enabled) => set({ enabled })}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="startsOn" label="First day">
                <Input
                  id="startsOn"
                  type="date"
                  required
                  value={campaign.startsOn}
                  onChange={(e) => set({ startsOn: e.target.value })}
                />
              </Field>
              <Field id="endsOn" label="Last day">
                <Input
                  id="endsOn"
                  type="date"
                  required
                  value={campaign.endsOn}
                  onChange={(e) => set({ endsOn: e.target.value })}
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Discount"
            description="Applies to every matching product. If a product has its own bigger discount, the bigger one is used."
          >
            <div className="grid gap-5 sm:grid-cols-3">
              <Field
                id="discountPercent"
                label="Percent off"
                hint="Use 0 for a greeting only."
              >
                <Input
                  id="discountPercent"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={90}
                  value={campaign.discountPercent}
                  onChange={(e) =>
                    set({ discountPercent: Number(e.target.value) })
                  }
                />
              </Field>
              <SelectField
                id="appliesTo"
                label="Products"
                value={campaign.appliesTo}
                onChange={(value) =>
                  set({ appliesTo: value as Campaign["appliesTo"] })
                }
                options={[
                  { value: "all", label: "Everything" },
                  { value: "printers", label: "Printers" },
                  { value: "accessories", label: "Accessories" },
                ]}
              />
              <SelectField
                id="brand"
                label="Brand"
                value={campaign.brand || ALL_BRANDS}
                onChange={(value) =>
                  set({ brand: value === ALL_BRANDS ? "" : value })
                }
                options={[
                  { value: ALL_BRANDS, label: "Every brand" },
                  ...BRANDS,
                ]}
              />
            </div>
          </Section>

          <Section title="Wording">
            <Field
              id="bannerText"
              label="Strip above the menu"
              hint="Shows on every page except the homepage."
            >
              <Input
                id="bannerText"
                required
                maxLength={120}
                value={campaign.bannerText}
                onChange={(e) => set({ bannerText: e.target.value })}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="headline" label="Printed page: headline">
                <Input
                  id="headline"
                  required
                  maxLength={40}
                  value={campaign.headline}
                  onChange={(e) => set({ headline: e.target.value })}
                />
              </Field>
              <Field id="bigText" label="Printed page: large text">
                <Input
                  id="bigText"
                  required
                  maxLength={8}
                  value={campaign.bigText}
                  onChange={(e) => set({ bigText: e.target.value })}
                />
              </Field>
            </div>
            <Field id="message" label="Printed page: message">
              <Textarea
                id="message"
                rows={2}
                maxLength={140}
                value={campaign.message}
                onChange={(e) => set({ message: e.target.value })}
              />
            </Field>
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 text-sm font-medium">Homepage preview</p>
          <div className="overflow-hidden rounded-xl bg-primary px-6 pt-6">
            <CampaignPrint campaign={campaign} />
          </div>
        </aside>
      </div>
    </form>
  );
}
