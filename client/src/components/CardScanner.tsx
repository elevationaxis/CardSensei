import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Camera, Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Card as CardType } from "@shared/schema";

interface CardScannerProps {
  onScanComplete?: (card: CardType) => void;
}

export default function CardScanner({ onScanComplete }: CardScannerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [frontImage, setFrontImage] = useState<File | null>(null);
  const [backImage, setBackImage] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [backPreview, setBackPreview] = useState<string | null>(null);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const scanMutation = useMutation({
    mutationFn: async ({ front, back }: { front: File; back: File }) => {
      const formData = new FormData();
      formData.append("frontImage", front);
      formData.append("backImage", back);
      
      const response = await fetch("/api/scan", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || error.error || "Failed to scan card");
      }
      
      return response.json() as Promise<CardType>;
    },
    onSuccess: (card) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      onScanComplete?.(card);
      setFrontImage(null);
      setBackImage(null);
      setFrontPreview(null);
      setBackPreview(null);
      toast({
        title: "Card scanned successfully!",
        description: `${card.name} has been added to your collection.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Scan failed",
        description: error instanceof Error ? error.message : "Failed to scan card",
        variant: "destructive",
      });
    },
  });

  const handleFrontImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFrontImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFrontPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBackImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBackImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBackPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = () => {
    if (frontImage && backImage) {
      scanMutation.mutate({ front: frontImage, back: backImage });
    }
  };

  const handleReset = () => {
    setFrontImage(null);
    setBackImage(null);
    setFrontPreview(null);
    setBackPreview(null);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Scan Your Card (Front & Back)
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Upload both sides of your card for accurate brand detection
        </p>
      </CardHeader>
      <CardContent>
        {scanMutation.isPending ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg font-medium">Analyzing card...</p>
            <p className="text-sm text-muted-foreground">
              AI is identifying your card details from both images
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Front of Card</label>
                <div
                  onClick={() => frontInputRef.current?.click()}
                  className={`
                    border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer
                    ${frontImage ? 'border-primary bg-primary/5' : 'border-border hover-elevate'}
                  `}
                  data-testid="upload-zone-front"
                >
                  <input
                    ref={frontInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFrontImageSelect}
                    className="hidden"
                    data-testid="input-file-front"
                  />
                  {frontPreview ? (
                    <div className="space-y-2">
                      <img 
                        src={frontPreview} 
                        alt="Front preview" 
                        className="max-h-32 mx-auto object-contain rounded"
                      />
                      <div className="flex items-center justify-center gap-2 text-primary text-sm">
                        <CheckCircle2 className="h-4 w-4" />
                        Front uploaded
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <Camera className="h-10 w-10 text-muted-foreground" />
                      <p className="text-sm font-medium">Capture Front</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Back of Card</label>
                <div
                  onClick={() => backInputRef.current?.click()}
                  className={`
                    border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer
                    ${backImage ? 'border-primary bg-primary/5' : 'border-border hover-elevate'}
                  `}
                  data-testid="upload-zone-back"
                >
                  <input
                    ref={backInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleBackImageSelect}
                    className="hidden"
                    data-testid="input-file-back"
                  />
                  {backPreview ? (
                    <div className="space-y-2">
                      <img 
                        src={backPreview} 
                        alt="Back preview" 
                        className="max-h-32 mx-auto object-contain rounded"
                      />
                      <div className="flex items-center justify-center gap-2 text-primary text-sm">
                        <CheckCircle2 className="h-4 w-4" />
                        Back uploaded
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <Camera className="h-10 w-10 text-muted-foreground" />
                      <p className="text-sm font-medium">Capture Back</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              {(frontImage || backImage) && (
                <Button 
                  variant="outline" 
                  onClick={handleReset}
                  data-testid="button-reset"
                >
                  Reset
                </Button>
              )}
              <Button 
                onClick={handleScan}
                disabled={!frontImage || !backImage}
                className="min-w-32"
                data-testid="button-scan"
              >
                {frontImage && backImage ? (
                  <>
                    Scan Card
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                ) : (
                  `Upload ${!frontImage ? 'Front' : 'Back'}`
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
