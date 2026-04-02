import CardGridItem from '../CardGridItem';
import baseballCard from '@assets/generated_images/vintage_baseball_card_1989_eae2e6ad.png';

export default function CardGridItemExample() {
  const mockCard = {
    id: '1',
    name: 'Ken Griffey Jr. Rookie',
    set: 'Upper Deck',
    year: '1989',
    imageUrl: baseballCard,
    estimatedValue: 1250.00,
    priceChange: 12.5,
    condition: 'PSA 9',
    rarity: 'Rookie'
  };

  return (
    <div className="w-64">
      <CardGridItem card={mockCard} onClick={() => console.log('Card clicked')} />
    </div>
  );
}
