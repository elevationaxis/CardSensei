import TopCardsTable from '../TopCardsTable';
import baseballCard from '@assets/generated_images/vintage_baseball_card_1989_eae2e6ad.png';
import pokemonCard from '@assets/generated_images/holographic_pokemon_card_4058634d.png';
import magicCard from '@assets/generated_images/vintage_magic_card_0c2b57bf.png';

export default function TopCardsTableExample() {
  const mockCards = [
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

  return <TopCardsTable cards={mockCards} />;
}
