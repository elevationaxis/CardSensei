import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, X } from "lucide-react";
import { useState } from "react";

interface FilterPanelProps {
  onClose?: () => void;
}

export default function FilterPanel({ onClose }: FilterPanelProps) {
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [yearOpen, setYearOpen] = useState(true);
  const [conditionOpen, setConditionOpen] = useState(true);
  const [rarityOpen, setRarityOpen] = useState(true);

  const conditions = ["Mint", "Near Mint", "Excellent", "Good", "Fair"];
  const rarities = ["Common", "Uncommon", "Rare", "Ultra Rare", "Secret Rare"];
  const years = ["2020-2024", "2015-2019", "2010-2014", "2000-2009", "Pre-2000"];

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle>Filters</CardTitle>
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-filters"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          <div className="space-y-6">
            <div className="space-y-4">
              <Label className="text-sm font-medium">Price Range</Label>
              <div className="space-y-4">
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={5000}
                  step={50}
                  className="w-full"
                  data-testid="slider-price-range"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>
            </div>

            <Collapsible open={yearOpen} onOpenChange={setYearOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full" data-testid="button-toggle-year">
                <Label className="text-sm font-medium">Year</Label>
                <ChevronDown className={`h-4 w-4 transition-transform ${yearOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-3">
                {years.map((year) => (
                  <div key={year} className="flex items-center space-x-2">
                    <Checkbox id={`year-${year}`} data-testid={`checkbox-year-${year}`} />
                    <label
                      htmlFor={`year-${year}`}
                      className="text-sm cursor-pointer"
                    >
                      {year}
                    </label>
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={conditionOpen} onOpenChange={setConditionOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full" data-testid="button-toggle-condition">
                <Label className="text-sm font-medium">Condition</Label>
                <ChevronDown className={`h-4 w-4 transition-transform ${conditionOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-3">
                {conditions.map((condition) => (
                  <div key={condition} className="flex items-center space-x-2">
                    <Checkbox id={`condition-${condition}`} data-testid={`checkbox-condition-${condition}`} />
                    <label
                      htmlFor={`condition-${condition}`}
                      className="text-sm cursor-pointer"
                    >
                      {condition}
                    </label>
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={rarityOpen} onOpenChange={setRarityOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full" data-testid="button-toggle-rarity">
                <Label className="text-sm font-medium">Rarity</Label>
                <ChevronDown className={`h-4 w-4 transition-transform ${rarityOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-3">
                {rarities.map((rarity) => (
                  <div key={rarity} className="flex items-center space-x-2">
                    <Checkbox id={`rarity-${rarity}`} data-testid={`checkbox-rarity-${rarity}`} />
                    <label
                      htmlFor={`rarity-${rarity}`}
                      className="text-sm cursor-pointer"
                    >
                      {rarity}
                    </label>
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" data-testid="button-clear-filters">
                Clear All
              </Button>
              <Button className="flex-1" data-testid="button-apply-filters">
                Apply Filters
              </Button>
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
