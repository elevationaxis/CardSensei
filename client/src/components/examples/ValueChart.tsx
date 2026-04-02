import ValueChart from '../ValueChart';

export default function ValueChartExample() {
  const mockData = [
    { date: 'Jan', value: 32000 },
    { date: 'Feb', value: 35200 },
    { date: 'Mar', value: 33800 },
    { date: 'Apr', value: 38500 },
    { date: 'May', value: 41200 },
    { date: 'Jun', value: 45830 },
  ];

  return <ValueChart data={mockData} />;
}
