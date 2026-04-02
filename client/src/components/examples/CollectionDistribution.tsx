import CollectionDistribution from '../CollectionDistribution';

export default function CollectionDistributionExample() {
  const mockData = [
    { name: 'Pokemon', value: 145, color: 'hsl(var(--chart-1))' },
    { name: 'Baseball', value: 98, color: 'hsl(var(--chart-2))' },
    { name: 'Basketball', value: 56, color: 'hsl(var(--chart-3))' },
    { name: 'Magic', value: 43, color: 'hsl(var(--chart-4))' },
  ];

  return <CollectionDistribution data={mockData} />;
}
