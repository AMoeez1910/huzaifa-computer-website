import { Button } from "@/components/ui/button";

interface SettingsFormProps {
  title: string;
  description: string;
  saveLabel: string;
  isSaving: boolean;
  onSave: () => void;
  children: React.ReactNode;
}

export const SettingsForm = ({
  title,
  description,
  saveLabel,
  isSaving,
  onSave,
  children,
}: SettingsFormProps) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      onSave();
    }}
    className="mx-auto max-w-3xl"
  >
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      <Button type="submit" size="lg" disabled={isSaving}>
        {isSaving ? "Saving…" : saveLabel}
      </Button>
    </div>
    <div className="mt-6 space-y-6">{children}</div>
  </form>
);
