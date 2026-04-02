import PortfolioSummary from "@/components/PortfolioSummary";
import ValueChart from "@/components/ValueChart";
import RecentActivity from "@/components/RecentActivity";
import TopCardsTable from "@/components/TopCardsTable";
import CollectionDistribution from "@/components/CollectionDistribution";
import { Button } from "@/components/ui/button";
import { Upload, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Card } from "@shared/schema";
import { useMemo } from "react";

import baseballCard from '@assets/generated_images/vintage_baseball_card_1989_eae2e6ad.png';
import pokemonCard from '@assets/generated_images/holographic_pokemon_card_4058634d.png';
import magicCard from '@assets/generated_images/vintage_magic_card_0c2b57bf.png';

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: cards = [], isLoading } = useQuery<Card[]>({
    queryKey: ["/api/cards"],
  });

  const portfolioStats = useMemo(() => {
    const totalValue = cards.reduce((sum, card) => sum + (card.estimatedValue || 0), 0);
    const totalCards = cards.length;
    
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const cardsAddedThisMonth = cards.filter(
      card => card.scannedAt && new Date(card.scannedAt) >= lastMonth
    ).length;

    return {
      totalValue: Math.round(totalValue),
      valueChange: 0,
      totalCards,
      cardsAdded: cardsAddedThisMonth,
    };
  }, [cards]);

  const chartData = [
    { date: 'Jan', value: 32000 },
    { date: 'Feb', value: 35200 },
    { date: 'Mar', value: 33800 },
    { date: 'Apr', value: 38500 },
    { date: 'May', value: 41200 },
    { date: 'Jun', value: 45830 },
  ];

  const distributionData = useMemo(() => {
    const sportCounts = cards.reduce((acc, card) => {
      const sport = card.sport || card.category || 'Other';
      acc[sport] = (acc[sport] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];
    
    return Object.entries(sportCounts)
      .map(([name, value], index) => ({
        name,
        value,
        color: colors[index % colors.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [cards]);

  const recentActivities = useMemo(() => {
    return cards
      .sort((a, b) => {
        const dateA = a.scannedAt ? new Date(a.scannedAt).getTime() : 0;
        const dateB = b.scannedAt ? new Date(b.scannedAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 4)
      .map((card) => ({
        id: card.id || '',
        type: 'added' as const,
        cardName: card.name,
        timestamp: card.scannedAt ? formatTimestamp(card.scannedAt) : 'Recently',
        value: card.estimatedValue || undefined,
      }));
  }, [cards]);

  const topCards = useMemo(() => {
    return cards
      .filter(card => card.estimatedValue && card.estimatedValue > 0)
      .sort((a, b) => (b.estimatedValue || 0) - (a.estimatedValue || 0))
      .slice(0, 3)
      .map((card) => ({
        id: card.id || '',
        name: card.name,
        set: card.set || 'Unknown',
        condition: card.grade || card.condition || 'N/A',
        value: card.estimatedValue || 0,
        change: 0,
        imageUrl: card.frontImageUrl || baseballCard,
      }));
  }, [cards]);

  function formatTimestamp(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
    return d.toLocaleDateString();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's your collection overview
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setLocation('/add')}
            data-testid="button-quick-add"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Manually
          </Button>
          <Button onClick={() => setLocation('/scan')} data-testid="button-scan-card">
            <Upload className="h-4 w-4 mr-2" />
            Scan Card
          </Button>
        </div>
      </div>

      <PortfolioSummary stats={portfolioStats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ValueChart data={chartData} />
        <CollectionDistribution data={distributionData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <TopCardsTable cards={topCards} />
        </div>
        <RecentActivity activities={recentActivities} />
      </div>
    </div>
  );
}
