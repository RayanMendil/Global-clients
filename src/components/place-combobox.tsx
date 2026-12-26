import { Check, ChevronsUpDown, MapPin } from "lucide-react";
import { useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CITIES, COUNTRIES, normalizeText, type Place } from "@/data/cities";
import { cn } from "@/lib/utils";
import type { SearchPlace } from "@/state/app-store";

export function PlaceCombobox({
  value,
  onChange,
}: {
  value: SearchPlace | null;
  onChange: (value: SearchPlace) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const choose = (place: Place) => {
    onChange({ label: place.label, place });
    setOpen(false);
    setQuery("");
  };

  const applyFreeText = () => {
    const label = query.trim();
    if (!label) return;
    onChange({ label, place: null });
    setOpen(false);
    setQuery("");
  };

  const renderItem = (place: Place) => (
    <CommandItem
      key={place.id}
      value={place.label}
      keywords={[normalizeText(place.label)]}
      onSelect={() => choose(place)}
    >
      <MapPin className="text-muted-foreground" />
      <span className="min-w-0 truncate">{place.label}</span>
      <Check
        className={cn("ml-auto", value?.place?.id === place.id ? "opacity-100" : "opacity-0")}
      />
    </CommandItem>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label="Ciudad o país"
          className="grid h-12 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-input bg-background px-3.5 text-left text-sm transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          <span className={cn("truncate", value ? "text-foreground" : "text-muted-foreground")}>
            {value?.label ?? "Ciudad o país"}
          </span>
          <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
        <Command>
          <CommandInput
            placeholder="Busca una ciudad o un país…"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty className="p-2">
              {query.trim() ? (
                <button
                  type="button"
                  onClick={applyFreeText}
                  className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  Buscar en «{query.trim()}»
                </button>
              ) : (
                <span className="block px-3 py-2 text-sm text-muted-foreground">
                  Escribe una ciudad o un país.
                </span>
              )}
            </CommandEmpty>
            <CommandGroup heading="Ciudades">{CITIES.map(renderItem)}</CommandGroup>
            <CommandGroup heading="Países">{COUNTRIES.map(renderItem)}</CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
