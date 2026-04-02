import PortfolioSummary from '../PortfolioSummary';

export default function PortfolioSummaryExample() {
  const mockStats = {
    totalValue: 45830,
    valueChange: 12.5,
    totalCards: 342,
    cardsAdded: 18
  };

  return <PortfolioSummary stats={mockStats} />;
}
