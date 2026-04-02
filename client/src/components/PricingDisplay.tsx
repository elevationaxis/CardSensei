import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

interface MarketPrice {
  marketplace: string;
  price: number;
  lastUpdated: string;
  confidence: "high" | "medium" | "low";
}

interface PricingDisplayProps {
  prices: MarketPrice[];
  cardName: string;
}

export default function PricingDisplay({ prices, cardName }: PricingDisplayProps) {
  const getConfidenceBadge = (confidence: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      high: "default",
      medium: "secondary",
      low: "outline",
    };
    return variants[confidence] || "outline";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Multi-Market Pricing</CardTitle>
        <p className="text-sm text-muted-foreground">
          Real-time prices for {cardName}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {prices.map((price, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 rounded-lg border hover-elevate"
              data-testid={`pricing-${price.marketplace}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{price.marketplace}</p>
                  <Badge variant={getConfidenceBadge(price.confidence)} className="text-xs">
                    {price.confidence} confidence
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Updated {price.lastUpdated}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-2xl font-bold">${price.price.toFixed(2)}</p>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
