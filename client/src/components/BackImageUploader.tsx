import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, X, Check, RotateCcw } from "lucide-react";

interface CardWithBack {
  id: string;
  frontImage: string;
  backImage?: string;
  backFile?: File;
}

interface BackImageUploaderProps {
  cards: CardWithBack[];
  onComplete: (cards: CardWithBack[]) => void;
  onSkip: () => void;
}

export default function BackImageUploader({ cards, onComplete, onSkip }: BackImageUploaderProps) {
  const [cardData, setCardData] = useState<CardWithBack[]>(cards);
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const handleBackUpload = (cardId: string, file: File) => {
    const imageUrl = URL.createObjectURL(file);
    setCardData(prev => prev.map(card => 
      card.id === cardId 
        ? { ...card, backImage: imageUrl, backFile: file }
        : card
    ));
  };

  const removeBackImage = (cardId: string) => {
    setCardData(prev => prev.map(card => 
      card.id === cardId 
        ? { ...card, backImage: undefined, backFile: undefined }
        : card
    ));
  };

  const cardsWithBacks = cardData.filter(c => c.backImage).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Add Back Images (Optional)</h3>
          <p className="text-sm text-muted-foreground">
            Adding back images improves AI accuracy for card identification
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          {cardsWithBacks} of {cardData.length} backs added
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {cardData.map((card, idx) => (
          <Card key={card.id} className="overflow-hidden" data-testid={`card-back-upload-${idx}`}>
            <div className="p-3 space-y-3">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                Card {idx + 1}
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground text-center">Front</div>
                  <div className="aspect-[3/4] rounded overflow-hidden bg-muted">
                    <img
                      src={card.frontImage}
                      alt={`Card ${idx + 1} front`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground text-center">Back</div>
                  <div className="aspect-[3/4] rounded overflow-hidden bg-muted relative">
                    {card.backImage ? (
                      <>
                        <img
                          src={card.backImage}
                          alt={`Card ${idx + 1} back`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => removeBackImage(card.id)}
                          className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1"
                          data-testid={`button-remove-back-${idx}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors">
                        <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                        <span className="text-xs text-muted-foreground">Add</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={el => fileInputRefs.current[card.id] = el}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleBackUpload(card.id, file);
                          }}
                          data-testid={`input-back-upload-${idx}`}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="ghost"
          onClick={onSkip}
          data-testid="button-skip-backs"
        >
          Skip - Use Front Only
        </Button>
        <Button
          onClick={() => onComplete(cardData)}
          data-testid="button-continue-with-backs"
        >
          <Check className="w-4 h-4 mr-2" />
          Continue{cardsWithBacks > 0 ? ` with ${cardsWithBacks} Back Image${cardsWithBacks > 1 ? 's' : ''}` : ''}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Tip: Back images help identify serial numbers, manufacturer details, and card variants
      </p>
    </div>
  );
}
