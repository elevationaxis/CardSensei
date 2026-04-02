import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trash2, Plus, RotateCcw, Check } from "lucide-react";

interface CropRegion {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageCropperProps {
  imageUrl: string;
  onCropComplete: (crops: CropRegion[]) => void;
  onCancel: () => void;
}

export default function ImageCropper({ imageUrl, onCropComplete, onCancel }: ImageCropperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [regions, setRegions] = useState<CropRegion[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [currentRegion, setCurrentRegion] = useState<CropRegion | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageSize({ width: img.width, height: img.height });
    };
    img.src = imageUrl;
  }, [imageUrl]);

  const getRelativePosition = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pos = getRelativePosition(e);
    setIsDrawing(true);
    setStartPoint(pos);
    setCurrentRegion({
      id: `crop-${Date.now()}`,
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0,
    });
  }, [getRelativePosition]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || !startPoint) return;
    const pos = getRelativePosition(e);
    
    setCurrentRegion({
      id: `crop-${Date.now()}`,
      x: Math.min(startPoint.x, pos.x),
      y: Math.min(startPoint.y, pos.y),
      width: Math.abs(pos.x - startPoint.x),
      height: Math.abs(pos.y - startPoint.y),
    });
  }, [isDrawing, startPoint, getRelativePosition]);

  const handleMouseUp = useCallback(() => {
    if (currentRegion && currentRegion.width > 2 && currentRegion.height > 2) {
      setRegions(prev => [...prev, { ...currentRegion, id: `crop-${Date.now()}` }]);
    }
    setIsDrawing(false);
    setStartPoint(null);
    setCurrentRegion(null);
  }, [currentRegion]);

  const removeRegion = (id: string) => {
    setRegions(prev => prev.filter(r => r.id !== id));
  };

  const clearAll = () => {
    setRegions([]);
  };

  const handleComplete = () => {
    if (regions.length > 0) {
      onCropComplete(regions);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Select Cards Manually</h3>
          <p className="text-sm text-muted-foreground">
            Draw rectangles around each card you want to scan
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {regions.length} card{regions.length !== 1 ? 's' : ''} selected
          </span>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div
          ref={containerRef}
          className="relative cursor-crosshair select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <img
            src={imageUrl}
            alt="Card photo"
            className="w-full h-auto max-h-[70vh] object-contain"
            draggable={false}
          />
          
          {regions.map((region, idx) => (
            <div
              key={region.id}
              className="absolute border-2 border-primary bg-primary/20 group"
              style={{
                left: `${region.x}%`,
                top: `${region.y}%`,
                width: `${region.width}%`,
                height: `${region.height}%`,
              }}
            >
              <div className="absolute -top-6 left-0 bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded">
                Card {idx + 1}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeRegion(region.id);
                }}
                className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}

          {currentRegion && currentRegion.width > 0 && (
            <div
              className="absolute border-2 border-dashed border-primary bg-primary/10"
              style={{
                left: `${currentRegion.x}%`,
                top: `${currentRegion.y}%`,
                width: `${currentRegion.width}%`,
                height: `${currentRegion.height}%`,
              }}
            />
          )}
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={clearAll}
            disabled={regions.length === 0}
            data-testid="button-clear-crops"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={onCancel}
            data-testid="button-cancel-crop"
          >
            Cancel
          </Button>
          <Button
            onClick={handleComplete}
            disabled={regions.length === 0}
            data-testid="button-confirm-crops"
          >
            <Check className="w-4 h-4 mr-2" />
            Scan {regions.length} Card{regions.length !== 1 ? 's' : ''}
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Tip: Click and drag to draw a rectangle around each card. The more precise your selection, the better the AI detection.
      </p>
    </div>
  );
}
