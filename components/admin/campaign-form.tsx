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
import { runAction } from "@/components/admin/run-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    // The other fields are hidden while the offer is off, so keep them as saved.
    const next = campaign.enabled ? campaign : { ...saved, enabled: false };
    startSaving(async () => {
      const result = await runAction(saveSetting("campaign", next));
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setSaved(next);
      setCampaign(next);
      toast.success("Offer saved");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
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

      <div className="mt-6 space-y-6">
        <Section title="When it shows">
          <SwitchField
            id="enabled"
            label="Show this offer"
            hint="It appears only between the two dates."
            checked={campaign.enabled}
            onChange={(enabled) => set({ enabled })}
          />
          {campaign.enabled && (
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
          )}
        </Section>

        {campaign.enabled && (
          <>
            <Section
              title="Discount"
              description="Applies to every matching product. If a product has its own bigger discount, the bigger one is used."
            >
              <div className="grid gap-5 sm:grid-cols-3">
                <Field
                  id="discountPercent"
                  label="Percent off"
                  hint="Use 0 to show only the message."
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

            <Section title="Message">
              <Field
                id="bannerText"
                label="Strip at the top of the website"
                hint="Shows on every page, with a link to the offers."
              >
                <Input
                  id="bannerText"
                  required
                  maxLength={120}
                  value={campaign.bannerText}
                  onChange={(e) => set({ bannerText: e.target.value })}
                />
              </Field>
            </Section>
          </>
        )}
      </div>
    </form>
  );
}
