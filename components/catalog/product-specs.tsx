import { Fragment } from "react";
import Link from "next/link";
import { QUIET_LINK } from "@/constants/styles";
import type { CatalogItem, CatalogKind } from "@/types/catalog";
import { getFunctionLabel } from "@/utils/catalog";
import { getCollectionForDetail } from "@/utils/collections";
import { makeCollectionRoute } from "@/utils/routes";

const getSpecs = (item: CatalogItem) => {
  const specs = [
    { label: "Brand", values: [item.brand] },
    {
      label: item.kind === "printers" ? "Technology" : "Type",
      values: [item.category],
    },
    { label: "Print color", values: [item.type] },
    { label: "Functions", values: [item.function] },
    { label: "Used for", values: item.usage },
    { label: "Condition", values: [item.condition] },
  ];
  return specs
    .map(({ label, values }) => ({
      label,
      values: values.filter((value) => value !== null),
    }))
    .filter(({ values }) => values.length > 0);
};

interface SpecValueProps {
  value: string;
  kind: CatalogKind;
  items: CatalogItem[];
}

const SpecValue = ({ value, kind, items }: SpecValueProps) => {
  const label = getFunctionLabel(value);
  const collection = getCollectionForDetail(value, kind, items);
  if (!collection) return label;
  return (
    <Link href={makeCollectionRoute(collection.slug)} className={QUIET_LINK}>
      {label}
    </Link>
  );
};

interface SpecRowProps {
  label: string;
  children: React.ReactNode;
}

const SpecRow = ({ label, children }: SpecRowProps) => (
  <div className="grid grid-cols-2 gap-4 py-2.5">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="font-medium">{children}</dd>
  </div>
);

interface ProductSpecsProps {
  item: CatalogItem;
  items: CatalogItem[];
}

export const ProductSpecs = ({ item, items }: ProductSpecsProps) => (
  <dl className="mt-3 divide-y border-y">
    {getSpecs(item).map(({ label, values }) => (
      <SpecRow key={label} label={label}>
        {values.map((value, index) => (
          <Fragment key={value}>
            {index > 0 && ", "}
            <SpecValue value={value} kind={item.kind} items={items} />
          </Fragment>
        ))}
      </SpecRow>
    ))}
    {item.worksWith.length > 0 && (
      <SpecRow label="Works with">
        <ul className="space-y-1.5">
          {item.worksWith.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} className={QUIET_LINK}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </SpecRow>
    )}
  </dl>
);
