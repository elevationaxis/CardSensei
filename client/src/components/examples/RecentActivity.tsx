import RecentActivity from '../RecentActivity';

export default function RecentActivityExample() {
  const mockActivities = [
    {
      id: '1',
      type: 'added' as const,
      cardName: 'Charizard VMAX',
      timestamp: '2 hours ago',
      value: 450.00,
    },
    {
      id: '2',
      type: 'updated' as const,
      cardName: 'Mike Trout Rookie',
      timestamp: '5 hours ago',
    },
    {
      id: '3',
      type: 'added' as const,
      cardName: 'Black Lotus',
      timestamp: '1 day ago',
      value: 2450.00,
    },
  ];

  return <RecentActivity activities={mockActivities} />;
}
