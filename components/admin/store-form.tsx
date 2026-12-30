"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveSetting } from "@/app/admin/actions";
import { ChoiceField, Field, Section } from "@/components/admin/field";
import { runAction } from "@/components/admin/run-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WEEKDAYS, type StoreDetails } from "@/lib/settings-schema";

type TextKey = Exclude<keyof StoreDetails, "openDays">;

export function StoreForm({ initial }: { initial: StoreDetails }) {
  const [store, setStore] = useState(initial);
  const [isSaving, startSaving] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startSaving(async () => {
      const result = await runAction(saveSetting("store", store));
      if (result.ok) toast.success("Store details saved");
      else toast.error(result.message);
    });
  }

  const textField = (
    key: TextKey,
    label: string,
    props: React.ComponentProps<"input"> & { hint?: string } = {},
  ) => {
    const { hint, ...inputProps } = props;
    return (
      <Field id={key} label={label} hint={hint}>
        <Input
          id={key}
          required
          value={store[key]}
          onChange={(e) => setStore({ ...store, [key]: e.target.value })}
          {...inputProps}
        />
      </Field>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl">Store details</h1>
          <p className="mt-1 text-muted-foreground">
            Used across the website and in Google results.
          </p>
        </div>
        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save details"}
        </Button>
      </div>

      <div className="mt-6 space-y-6">
        <Section title="Contact">
          <div className="grid gap-5 sm:grid-cols-2">
            {textField("phone", "Phone number", { type: "tel" })}
            {textField("whatsapp", "WhatsApp number", { type: "tel" })}
          </div>
          {textField("email", "Email", { type: "email" })}
        </Section>

        <Section title="Address">
          {textField("shop", "Shop and building")}
          {textField("street", "Street")}
          <div className="grid gap-5 sm:grid-cols-2">
            {textField("city", "City")}
            {textField("postalCode", "Postal code", { required: false })}
          </div>
        </Section>

        <Section title="Opening hours">
          <ChoiceField
            label="Open on"
            type="multiple"
            options={WEEKDAYS.map((day) => ({
              value: day,
              label: day.slice(0, 3),
            }))}
            value={store.openDays}
            onValueChange={(days: string[]) =>
              setStore({
                ...store,
                openDays: WEEKDAYS.filter((day) => days.includes(day)),
              })
            }
          />
          <div className="grid gap-5 sm:grid-cols-2">
            {textField("opensAt", "Opens at", { type: "time" })}
            {textField("closesAt", "Closes at", { type: "time" })}
          </div>
        </Section>
      </div>
    </form>
  );
}
