import PricingDisplay from '../PricingDisplay';

export default function PricingDisplayExample() {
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

  return <PricingDisplay prices={mockPrices} cardName="Ken Griffey Jr. Rookie" />;
}
