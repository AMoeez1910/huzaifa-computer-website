"use client";

import { useState } from "react";
import { saveSetting } from "@/app/admin/actions";
import {
  Section,
  SelectField,
  SwitchField,
  TextField,
} from "@/components/admin/fields";
import { SettingsForm } from "@/components/admin/settings-form";
import { EVERY_BRAND, MAX_DISCOUNT } from "@/constants/admin";
import { BRANDS } from "@/constants/catalog";
import { useAdminAction } from "@/hooks/use-admin-action";
import type { Campaign } from "@/schemas/settings";
import { formatDay, getCampaignStatus } from "@/utils/campaign";

const PRODUCT_CHOICES = [
  { value: "all", label: "Everything" },
  { value: "printers", label: "Printers" },
  { value: "accessories", label: "Accessories" },
];

const BRAND_CHOICES = [{ value: EVERY_BRAND, label: "Every brand" }, ...BRANDS];

const getStatusText = (campaign: Campaign) =>
  ({
    off: "Off. Visitors do not see this offer.",
    scheduled: `Starts on ${formatDay(campaign.startsOn)}.`,
    live: `On the website now, until ${formatDay(campaign.endsOn)}.`,
    ended: `Ended on ${formatDay(campaign.endsOn)}.`,
  })[getCampaignStatus(campaign)];

interface CampaignFormProps {
  initial: Campaign;
}

export const CampaignForm = ({ initial }: CampaignFormProps) => {
  const [saved, setSaved] = useState(initial);
  const [campaign, setCampaign] = useState(initial);
  const { isRunning, run } = useAdminAction();
  const set = (change: Partial<Campaign>) =>
    setCampaign((current) => ({ ...current, ...change }));

  const save = () => {
    const next = campaign.enabled ? campaign : { ...saved, enabled: false };
    run(() => saveSetting("campaign", next), {
      successMessage: "Offer saved",
      onSuccess: () => {
        setSaved(next);
        setCampaign(next);
      },
    });
  };

  return (
    <SettingsForm
      title="Offers"
      description={getStatusText(saved)}
      saveLabel="Save offer"
      isSaving={isRunning}
      onSave={save}
    >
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
            <TextField
              id="startsOn"
              label="First day"
              type="date"
              required
              value={campaign.startsOn}
              onChange={(startsOn) => set({ startsOn })}
            />
            <TextField
              id="endsOn"
              label="Last day"
              type="date"
              required
              value={campaign.endsOn}
              onChange={(endsOn) => set({ endsOn })}
            />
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
              <TextField
                id="discountPercent"
                label="Percent off"
                hint="Use 0 to show only the message."
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_DISCOUNT}
                value={campaign.discountPercent}
                onChange={(value) => set({ discountPercent: Number(value) })}
              />
              <SelectField
                id="appliesTo"
                label="Products"
                value={campaign.appliesTo}
                onChange={(value) =>
                  set({ appliesTo: value as Campaign["appliesTo"] })
                }
                options={PRODUCT_CHOICES}
              />
              <SelectField
                id="brand"
                label="Brand"
                value={campaign.brand || EVERY_BRAND}
                onChange={(value) =>
                  set({ brand: value === EVERY_BRAND ? "" : value })
                }
                options={BRAND_CHOICES}
              />
            </div>
          </Section>

          <Section title="Message">
            <TextField
              id="bannerText"
              label="Strip at the top of the website"
              hint="Shows on every page, with a link to the offers."
              required
              maxLength={120}
              value={campaign.bannerText}
              onChange={(bannerText) => set({ bannerText })}
            />
          </Section>
        </>
      )}
    </SettingsForm>
  );
};
