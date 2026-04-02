import ValueChart from "@/components/ValueChart";
import CollectionDistribution from "@/components/CollectionDistribution";
import TopCardsTable from "@/components/TopCardsTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import baseballCard from '@assets/generated_images/vintage_baseball_card_1989_eae2e6ad.png';
import pokemonCard from '@assets/generated_images/holographic_pokemon_card_4058634d.png';
import magicCard from '@assets/generated_images/vintage_magic_card_0c2b57bf.png';

export default function Analytics() {
  const valueData = [
    { date: 'Jan', value: 32000 },
    { date: 'Feb', value: 35200 },
    { date: 'Mar', value: 33800 },
    { date: 'Apr', value: 38500 },
    { date: 'May', value: 41200 },
    { date: 'Jun', value: 45830 },
  ];

  const distributionData = [
    { name: 'Pokemon', value: 145, color: 'hsl(var(--chart-1))' },
    { name: 'Baseball', value: 98, color: 'hsl(var(--chart-2))' },
    { name: 'Basketball', value: 56, color: 'hsl(var(--chart-3))' },
    { name: 'Magic', value: 43, color: 'hsl(var(--chart-4))' },
  ];

  const conditionData = [
    { condition: 'Mint', count: 89 },
    { condition: 'Near Mint', count: 134 },
    { condition: 'Excellent', count: 76 },
    { condition: 'Good', count: 32 },
    { condition: 'Fair', count: 11 },
  ];

  const topCards = [
    {
      id: '1',
      name: 'Ken Griffey Jr. Rookie',
      set: 'Upper Deck',
      condition: 'PSA 10',
      value: 2450,
      change: 15.2,
      imageUrl: baseballCard,
    },
    {
      id: '2',
      name: 'Charizard Holo',
      set: 'Base Set',
      condition: 'PSA 9',
      value: 1875,
      change: 8.5,
      imageUrl: pokemonCard,
    },
    {
      id: '3',
      name: 'Black Lotus',
      set: 'Alpha',
      condition: 'BGS 9',
      value: 1650,
      change: -3.2,
      imageUrl: magicCard,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Deep insights into your collection performance
          </p>
        </div>
        <Select defaultValue="6m">
          <SelectTrigger className="w-40" data-testid="select-timerange">
            <SelectValue placeholder="Time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1m">Last Month</SelectItem>
            <SelectItem value="3m">Last 3 Months</SelectItem>
            <SelectItem value="6m">Last 6 Months</SelectItem>
            <SelectItem value="1y">Last Year</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ValueChart data={valueData} title="Portfolio Value Trend" />
        <CollectionDistribution data={distributionData} title="Collection by Category" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Condition Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={conditionData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="condition"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--popover-border))",
                  borderRadius: "var(--radius)",
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <TopCardsTable cards={topCards} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Card Value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">$134.00</p>
            <p className="text-xs text-muted-foreground mt-1">Across all cards</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Sets</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">47</p>
            <p className="text-xs text-muted-foreground mt-1">Unique sets owned</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">68%</p>
            <p className="text-xs text-muted-foreground mt-1">Average set completion</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
