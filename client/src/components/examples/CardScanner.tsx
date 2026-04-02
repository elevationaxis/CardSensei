import CardScanner from '../CardScanner';

export default function CardScannerExample() {
  return (
    <CardScanner onScanComplete={(file) => console.log('Scan complete:', file.name)} />
  );
}
