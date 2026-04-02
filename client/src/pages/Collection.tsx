import { useState } from "react";
import CardGridItem, { type CardData } from "@/components/CardGridItem";
import SearchBar from "@/components/SearchBar";
import FilterPanel from "@/components/FilterPanel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PricingDisplay from "@/components/PricingDisplay";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Edit, Trash2 } from "lucide-react";
import type { Card } from "@shared/schema";

import baseballCard from '@assets/generated_images/vintage_baseball_card_1989_eae2e6ad.png';
import pokemonCard from '@assets/generated_images/holographic_pokemon_card_4058634d.png';
import magicCard from '@assets/generated_images/vintage_magic_card_0c2b57bf.png';
import basketballCard from '@assets/generated_images/basketball_rookie_card_85731ce9.png';
import vintageCard from '@assets/generated_images/1952_vintage_baseball_card_b294e131.png';
import yugiohCard from '@assets/generated_images/yugioh_ultra_rare_card_429f3898.png';

export default function Collection() {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: cards = [], isLoading } = useQuery<Card[]>({
    queryKey: ["/api/cards"],
  });

  const deleteCardMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/cards/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      setSelectedCard(null);
      toast({
        title: "Card deleted",
        description: "The card has been removed from your collection.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete card",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    },
  });

  const mockCards: CardData[] = [
    {
      id: '1',
      name: 'Ken Griffey Jr. Rookie',
      set: 'Upper Deck',
      year: '1989',
      imageUrl: baseballCard,
      estimatedValue: 1250.00,
      priceChange: 12.5,
      condition: 'PSA 9',
      rarity: 'Rookie',
    },
    {
      id: '2',
      name: 'Charizard Holo',
      set: 'Base Set',
      year: '1999',
      imageUrl: pokemonCard,
      estimatedValue: 875.00,
      priceChange: 8.3,
      condition: 'Near Mint',
      rarity: 'Holo Rare',
    },
    {
      id: '3',
      name: 'Black Lotus',
      set: 'Alpha',
      year: '1993',
      imageUrl: magicCard,
      estimatedValue: 2450.00,
      priceChange: -2.1,
      condition: 'Excellent',
      rarity: 'Rare',
    },
    {
      id: '4',
      name: 'LeBron James Rookie',
      set: 'Topps Chrome',
      year: '2003',
      imageUrl: basketballCard,
      estimatedValue: 1820.00,
      priceChange: 15.7,
      condition: 'PSA 10',
      rarity: 'Refractor',
    },
    {
      id: '5',
      name: 'Mickey Mantle',
      set: 'Topps',
      year: '1952',
      imageUrl: vintageCard,
      estimatedValue: 3200.00,
      priceChange: 5.2,
      condition: 'Good',
      rarity: 'Vintage',
    },
    {
      id: '6',
      name: 'Blue-Eyes White Dragon',
      set: 'Legend of Blue Eyes',
      year: '2002',
      imageUrl: yugiohCard,
      estimatedValue: 425.00,
      condition: 'Mint',
      rarity: 'Ultra Rare',
    },
    {
      id: '7',
      name: 'Pikachu Illustrator',
      set: 'Promo',
      year: '1998',
      imageUrl: pokemonCard,
      estimatedValue: 1950.00,
      priceChange: 22.1,
      condition: 'Near Mint',
      rarity: 'Promo',
    },
    {
      id: '8',
      name: 'Babe Ruth',
      set: 'Goudey',
      year: '1933',
      imageUrl: vintageCard,
      estimatedValue: 2800.00,
      priceChange: -1.5,
      condition: 'Fair',
      rarity: 'Vintage',
    },
  ];

  const mockPrices = [
    {
      marketplace: 'TCGPlayer',
      price: 1249.99,
      lastUpdated: '2 hours ago',
      confidence: 'high' as const,
    },
    {
      marketplace: 'eBay',
      price: 1275.00,
      lastUpdated: '5 hours ago',
      confidence: 'high' as const,
    },
    {
      marketplace: 'CardMarket',
      price: 1225.50,
      lastUpdated: '1 day ago',
      confidence: 'medium' as const,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold">My Collection</h1>
        <p className="text-muted-foreground mt-1">
          {isLoading ? "Loading..." : `Browse and manage your ${cards.length} cards`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <SearchBar
          onSearch={(query) => console.log('Search:', query)}
          onToggleFilters={() => setShowFilters(!showFilters)}
        />
        <Select defaultValue="value-high">
          <SelectTrigger className="w-full sm:w-48" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="value-high">Highest Value</SelectItem>
            <SelectItem value="value-low">Lowest Value</SelectItem>
            <SelectItem value="name">Name A-Z</SelectItem>
            <SelectItem value="date-added">Recently Added</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-8">
        {showFilters && (
          <div className="hidden lg:block w-80 flex-shrink-0">
            <FilterPanel onClose={() => setShowFilters(false)} />
          </div>
        )}

        <div className="lg:hidden">
          <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetTrigger asChild>
              <Button variant="outline">Filters</Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <FilterPanel onClose={() => setShowFilters(false)} />
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex-1">
          {isLoading ? (
            <div className="text-center py-12">Loading your collection...</div>
          ) : cards.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No cards in your collection yet</p>
              <Button onClick={() => setLocation("/scan")}>Scan Your First Card</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {cards.map((card) => {
                const cardData: CardData = {
                  id: card.id || "",
                  name: card.name,
                  set: card.set || "Unknown",
                  year: card.year || undefined,
                  imageUrl: card.frontImageUrl || baseballCard,
                  estimatedValue: card.estimatedValue ?? undefined,
                  marketPrice: card.marketPrice ?? undefined,
                  marketPriceSource: card.marketPriceSource ?? undefined,
                  marketPriceUpdatedAt: card.marketPriceUpdatedAt ?? undefined,
                  condition: card.condition || card.grade || undefined,
                  rarity: card.rarity || undefined,
                };
                return (
                  <CardGridItem
                    key={card.id}
                    card={cardData}
                    onClick={() => setSelectedCard(card)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedCard} onOpenChange={(open) => !open && setSelectedCard(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedCard && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <DialogTitle className="text-2xl">{selectedCard.name}</DialogTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setLocation(`/edit/${selectedCard.id}`)}
                      data-testid="button-edit-card"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this card?")) {
                          deleteCardMutation.mutate(selectedCard.id);
                        }
                      }}
                      data-testid="button-delete-card"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                <div>
                  {selectedCard.frontImageUrl && (
                    <div className="space-y-3">
                      <img
                        src={selectedCard.frontImageUrl}
                        alt={`${selectedCard.name} front`}
                        className="w-full rounded-lg"
                      />
                      {selectedCard.backImageUrl && (
                        <img
                          src={selectedCard.backImageUrl}
                          alt={`${selectedCard.name} back`}
                          className="w-full rounded-lg"
                        />
                      )}
                    </div>
                  )}
                  <div className="mt-4 space-y-2">
                    {selectedCard.set && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Set:</span>
                        <span className="font-medium">{selectedCard.set}</span>
                      </div>
                    )}
                    {selectedCard.year && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Year:</span>
                        <span className="font-medium">{selectedCard.year}</span>
                      </div>
                    )}
                    {(selectedCard.condition || selectedCard.grade) && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Condition:</span>
                        <Badge variant="secondary">
                          {selectedCard.grade || selectedCard.condition}
                        </Badge>
                      </div>
                    )}
                    {selectedCard.rarity && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Rarity:</span>
                        <Badge>{selectedCard.rarity}</Badge>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <PricingDisplay prices={mockPrices} cardName={selectedCard.name} />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
