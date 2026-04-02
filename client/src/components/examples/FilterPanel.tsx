import FilterPanel from '../FilterPanel';

export default function FilterPanelExample() {
  return (
    <div className="w-80">
      <FilterPanel onClose={() => console.log('Close filters')} />
    </div>
  );
}
