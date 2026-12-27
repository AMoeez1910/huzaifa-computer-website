import type { CSSProperties } from "react";
import styles from "@/components/homepage/campaign-print.module.css";
import { formatDay, type Campaign } from "@/lib/settings-schema";

export function CampaignPrint({ campaign }: { campaign: Campaign }) {
  const { bigText, headline, message, discountPercent, endsOn } = campaign;

  return (
    <div className={styles.scene}>
      <div className={styles.outfeed}>
        <div className={styles.page}>
          <p className="text-lg font-semibold">{headline}</p>
          <p
            className={styles.bigText}
            style={{ "--length": Math.max(bigText.length, 4) } as CSSProperties}
          >
            {bigText}
          </p>
          {discountPercent > 0 && (
            <p className="mt-4 text-2xl font-bold text-sale">
              {discountPercent}% off
            </p>
          )}
          {message && <p className="mt-3 text-balance">{message}</p>}
          {discountPercent > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              Until {formatDay(endsOn)}
            </p>
          )}
        </div>
      </div>
      <div className={styles.printer} aria-hidden>
        <div className={styles.slot} />
        <div className={styles.tray} />
      </div>
    </div>
  );
}
