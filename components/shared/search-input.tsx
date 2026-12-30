import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

interface SearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const SearchInput = ({
  label,
  placeholder,
  value,
  onChange,
  className,
}: SearchInputProps) => (
  <div className={cn("relative flex-1", className)}>
    <Search
      className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden
    />
    <Input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={label}
      className="h-11 bg-card pl-10"
    />
  </div>
);
