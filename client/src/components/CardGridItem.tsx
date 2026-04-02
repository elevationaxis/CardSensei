import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

export interface CardData {
  id: string;
  name: string;
  set: string;
  year?: string;
  imageUrl: string;
  estimatedValue?: number;
  marketPrice?: number;
  marketPriceSource?: string;
  marketPriceUpdatedAt?: Date | string;
  priceChange?: number;
  condition?: string;
  rarity?: string;
}

interface CardGridItemProps {
  card: CardData;
  onClick?: () => void;
}

export default function CardGridItem({ card, onClick }: CardGridItemProps) {
  const isPriceUp = (card.priceChange ?? 0) > 0;
  const isPriceDown = (card.priceChange ?? 0) < 0;

  return (
    <Card
      className="overflow-hidden hover-elevate active-elevate-2 cursor-pointer"
      onClick={onClick}
      data-testid={`card-item-${card.id}`}
    >
      <div className="aspect-[3/4] relative overflow-hidden bg-muted">
        <img
          src={card.imageUrl}
          alt={card.name}
          className="w-full h-full object-cover"
        />
        {card.rarity && (
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="text-xs">
              {card.rarity}
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4 space-y-2">
        <div>
          <h3 className="font-medium text-base line-clamp-1" data-testid={`text-card-name-${card.id}`}>
            {card.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {card.set}{card.year ? ` • ${card.year}` : ''}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {card.marketPrice ? (
              <div>
                <p className="text-lg font-semibold" data-testid={`text-price-${card.id}`}>
                  ${card.marketPrice.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">Market Price</p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-semibold" data-testid={`text-price-${card.id}`}>
                  ${(card.estimatedValue ?? 0).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {card.condition || 'Estimated'}
                </p>
              </div>
            )}
          </div>
          {(isPriceUp || isPriceDown) && (
            <Badge
              variant={isPriceUp ? "default" : "destructive"}
              className="gap-1"
            >
              {isPriceUp ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {Math.abs(card.priceChange ?? 0)}%
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
