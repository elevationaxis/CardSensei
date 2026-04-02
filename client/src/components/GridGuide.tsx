import { Grid3x3, LayoutGrid } from "lucide-react";

export default function GridGuide() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground">
        Best Practice: How to Position Your Cards
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        {/* 3x3 Grid Example */}
        <div className="border border-muted-foreground/20 rounded-lg p-4 bg-muted/30">
          <div className="flex items-center gap-2 mb-3">
            <Grid3x3 className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium">3×3 Layout (9 cards)</span>
          </div>
          <div className="aspect-square bg-background border border-dashed border-muted-foreground/40 rounded">
            <div className="grid grid-cols-3 grid-rows-3 h-full gap-0.5 p-0.5">
              {Array(9).fill(0).map((_, i) => (
                <div
                  key={i}
                  className="bg-muted border border-muted-foreground/30 rounded-sm flex items-center justify-center text-xs text-muted-foreground"
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Arrange cards in a grid with even spacing for best detection
          </p>
        </div>

        {/* 3x4 Grid Example */}
        <div className="border border-muted-foreground/20 rounded-lg p-4 bg-muted/30">
          <div className="flex items-center gap-2 mb-3">
            <LayoutGrid className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium">3×4 Layout (12 cards)</span>
          </div>
          <div className="aspect-square bg-background border border-dashed border-muted-foreground/40 rounded">
            <div className="grid grid-cols-4 grid-rows-3 h-full gap-0.5 p-0.5">
              {Array(12).fill(0).map((_, i) => (
                <div
                  key={i}
                  className="bg-muted border border-muted-foreground/30 rounded-sm flex items-center justify-center text-xs text-muted-foreground"
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Perfect for maximizing cards per photo (8-12 recommended)
          </p>
        </div>
      </div>

      <div className="bg-background border border-muted-foreground/20 rounded-lg p-3 space-y-2">
        <p className="text-xs font-semibold">Pro Tips:</p>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Use good lighting—avoid glare and shadows</li>
          <li>• Keep cards flat and parallel to the camera</li>
          <li>• Leave small gaps between cards (like on a mat)</li>
          <li>• Front side of cards should face the camera</li>
          <li>• Take photo straight on, not at an angle</li>
        </ul>
      </div>
    </div>
  );
}
