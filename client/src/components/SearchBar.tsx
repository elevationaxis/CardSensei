import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface SearchBarProps {
  onSearch?: (query: string) => void;
  onToggleFilters?: () => void;
  placeholder?: string;
}

export default function SearchBar({ onSearch, onToggleFilters, placeholder = "Search your collection..." }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleSearch = (value: string) => {
    setQuery(value);
    onSearch?.(value);
  };

  return (
    <div className="flex gap-2 w-full">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-9"
          data-testid="input-search"
        />
      </div>
      <Button
        variant="outline"
        size="default"
        onClick={onToggleFilters}
        data-testid="button-toggle-filters"
      >
        <SlidersHorizontal className="h-4 w-4" />
      </Button>
    </div>
  );
}
