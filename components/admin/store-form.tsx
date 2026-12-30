"use client";

import { useState } from "react";
import { saveSetting } from "@/app/admin/actions";
import { ChoiceField, Section, TextField } from "@/components/admin/fields";
import { SettingsForm } from "@/components/admin/settings-form";
import { WEEKDAYS } from "@/constants/settings";
import { useAdminAction } from "@/hooks/use-admin-action";
import type { StoreDetails } from "@/schemas/settings";

const DAY_CHOICES = WEEKDAYS.map((day) => ({
  value: day,
  label: day.slice(0, 3),
}));

interface StoreFormProps {
  initial: StoreDetails;
}

export const StoreForm = ({ initial }: StoreFormProps) => {
  const [store, setStore] = useState(initial);
  const { isRunning, run } = useAdminAction();

  const bind = (key: Exclude<keyof StoreDetails, "openDays">) => ({
    id: key,
    required: true,
    value: store[key],
    onChange: (value: string) => setStore({ ...store, [key]: value }),
  });

  return (
    <SettingsForm
      title="Store details"
      description="Used across the website and in Google results."
      saveLabel="Save details"
      isSaving={isRunning}
      onSave={() =>
        run(() => saveSetting("store", store), {
          successMessage: "Store details saved",
        })
      }
    >
      <Section title="Contact">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Phone number" type="tel" {...bind("phone")} />
          <TextField label="WhatsApp number" type="tel" {...bind("whatsapp")} />
        </div>
        <TextField label="Email" type="email" {...bind("email")} />
      </Section>

      <Section title="Address">
        <TextField label="Shop and building" {...bind("shop")} />
        <TextField label="Street" {...bind("street")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="City" {...bind("city")} />
          <TextField
            label="Postal code"
            {...bind("postalCode")}
            required={false}
          />
        </div>
      </Section>

      <Section title="Opening hours">
        <ChoiceField
          label="Open on"
          type="multiple"
          options={DAY_CHOICES}
          value={store.openDays}
          onValueChange={(days: string[]) =>
            setStore({
              ...store,
              openDays: WEEKDAYS.filter((day) => days.includes(day)),
            })
          }
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Opens at" type="time" {...bind("opensAt")} />
          <TextField label="Closes at" type="time" {...bind("closesAt")} />
        </div>
      </Section>
    </SettingsForm>
  );
};
