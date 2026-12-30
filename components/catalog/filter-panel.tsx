import { Checkbox } from "@/components/ui/checkbox";
import type { useCatalogFilters } from "@/hooks/use-catalog-filters";
import { getFunctionLabel } from "@/utils/catalog";

interface FilterOptionProps {
  id: string;
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}

const FilterOption = ({
  id,
  label,
  count,
  checked,
  onChange,
}: FilterOptionProps) => (
  <label
    htmlFor={id}
    className="flex min-h-10 cursor-pointer items-center gap-3 lg:min-h-8 lg:text-sm"
  >
    <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
    {label}
    {count !== undefined && (
      <span className="ml-auto text-muted-foreground tabular-nums">
        {count}
      </span>
    )}
  </label>
);

interface FilterPanelProps {
  idPrefix: string;
  catalog: ReturnType<typeof useCatalogFilters>;
}

export const FilterPanel = ({ idPrefix, catalog }: FilterPanelProps) => {
  const { filters, facets, hasOffers, update, toggle } = catalog;
  return (
    <div className="space-y-6">
      {hasOffers && (
        <FilterOption
          id={`${idPrefix}-offers`}
          label="On offer"
          checked={filters.offersOnly}
          onChange={() => update({ offersOnly: !filters.offersOnly })}
        />
      )}
      {facets.map(({ key, label, options }) => (
        <fieldset key={key}>
          <legend className="pb-1 font-semibold">{label}</legend>
          {options.map(({ value, count }) => (
            <FilterOption
              key={value}
              id={`${idPrefix}-${key}-${value}`}
              label={getFunctionLabel(value)}
              count={count}
              checked={filters.selected[key]?.includes(value) ?? false}
              onChange={() => toggle(key, value)}
            />
          ))}
        </fieldset>
      ))}
    </div>
  );
};
