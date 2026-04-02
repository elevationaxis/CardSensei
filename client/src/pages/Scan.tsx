import CardScanner from "@/components/CardScanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Sparkles, DollarSign } from "lucide-react";
import { useState } from "react";
import type { Card as CardType } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

export default function Scan() {
  const [scannedCard, setScannedCard] = useState<CardType | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold">Scan Your Cards</h1>
        <p className="text-muted-foreground mt-1">
          Use AI-powered scanning to instantly identify and add cards to your collection
        </p>
      </div>

      {scannedCard && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                Card Scanned Successfully
              </span>
              {scannedCard.estimatedValue && (
                <span className="flex items-center gap-1 text-primary">
                  <DollarSign className="h-4 w-4" />
                  {scannedCard.estimatedValue.toFixed(2)}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {scannedCard.frontImageUrl && (
                <div className="flex flex-col gap-3">
                  <div className="flex justify-center">
                    <img 
                      src={scannedCard.frontImageUrl} 
                      alt={`${scannedCard.name} front`}
                      className="max-h-64 w-auto object-contain rounded-lg"
                      data-testid="img-scanned-card-front"
                    />
                  </div>
                  {scannedCard.backImageUrl && (
                    <div className="flex justify-center">
                      <img 
                        src={scannedCard.backImageUrl} 
                        alt={`${scannedCard.name} back`}
                        className="max-h-64 w-auto object-contain rounded-lg"
                        data-testid="img-scanned-card-back"
                      />
                    </div>
                  )}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-xl" data-testid="text-card-name">{scannedCard.name}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {scannedCard.sport && <Badge data-testid="badge-sport">{scannedCard.sport}</Badge>}
                    {scannedCard.year && <Badge variant="secondary" data-testid="badge-year">{scannedCard.year}</Badge>}
                    {scannedCard.category && <Badge variant="secondary" data-testid="badge-category">{scannedCard.category}</Badge>}
                    {scannedCard.rarity && <Badge data-testid="badge-rarity">{scannedCard.rarity}</Badge>}
                  </div>
                </div>

                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {scannedCard.player && (
                    <div>
                      <p className="text-muted-foreground">Player</p>
                      <p className="font-medium" data-testid="text-player">{scannedCard.player}</p>
                    </div>
                  )}
                  {scannedCard.team && (
                    <div>
                      <p className="text-muted-foreground">Team</p>
                      <p className="font-medium" data-testid="text-team">{scannedCard.team}</p>
                    </div>
                  )}
                  {scannedCard.brand && (
                    <div>
                      <p className="text-muted-foreground">Brand</p>
                      <p className="font-medium" data-testid="text-brand">{scannedCard.brand}</p>
                    </div>
                  )}
                  {scannedCard.manufacturer && (
                    <div>
                      <p className="text-muted-foreground">Manufacturer</p>
                      <p className="font-medium" data-testid="text-manufacturer">{scannedCard.manufacturer}</p>
                    </div>
                  )}
                </div>

                {/* Set Info */}
                {(scannedCard.set || scannedCard.setNumber || scannedCard.cardNumber) && (
                  <div>
                    <p className="text-muted-foreground text-sm font-semibold mb-2">Set Information</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {scannedCard.set && (
                        <div>
                          <p className="text-muted-foreground">Set</p>
                          <p className="font-medium" data-testid="text-set">{scannedCard.set}</p>
                        </div>
                      )}
                      {scannedCard.setNumber && (
                        <div>
                          <p className="text-muted-foreground">Set #</p>
                          <p className="font-medium" data-testid="text-set-number">{scannedCard.setNumber}</p>
                        </div>
                      )}
                      {scannedCard.cardNumber && (
                        <div>
                          <p className="text-muted-foreground">Card #</p>
                          <p className="font-medium" data-testid="text-card-number">{scannedCard.cardNumber}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Variants & Special Features */}
                {(scannedCard.subcategory || scannedCard.parallel || scannedCard.variant || scannedCard.serialNumber) && (
                  <div>
                    <p className="text-muted-foreground text-sm font-semibold mb-2">Variants & Features</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {scannedCard.subcategory && (
                        <div>
                          <p className="text-muted-foreground">Subcategory</p>
                          <p className="font-medium" data-testid="text-subcategory">{scannedCard.subcategory}</p>
                        </div>
                      )}
                      {scannedCard.parallel && (
                        <div>
                          <p className="text-muted-foreground">Parallel</p>
                          <p className="font-medium" data-testid="text-parallel">{scannedCard.parallel}</p>
                        </div>
                      )}
                      {scannedCard.variant && (
                        <div>
                          <p className="text-muted-foreground">Variant</p>
                          <p className="font-medium" data-testid="text-variant">{scannedCard.variant}</p>
                        </div>
                      )}
                      {scannedCard.serialNumber && (
                        <div>
                          <p className="text-muted-foreground">Serial #</p>
                          <p className="font-medium" data-testid="text-serial-number">{scannedCard.serialNumber}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Special Features Array */}
                {scannedCard.special && scannedCard.special.length > 0 && (
                  <div>
                    <p className="text-muted-foreground text-sm font-semibold mb-2">Special Features</p>
                    <div className="flex flex-wrap gap-2">
                      {scannedCard.special.map((feature, idx) => (
                        <Badge key={idx} variant="secondary" data-testid={`badge-special-${idx}`}>
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Condition & Grade */}
                {(scannedCard.condition || scannedCard.grade) && (
                  <div>
                    <p className="text-muted-foreground text-sm font-semibold mb-2">Condition</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {scannedCard.condition && (
                        <div>
                          <p className="text-muted-foreground">Condition</p>
                          <p className="font-medium" data-testid="text-condition">{scannedCard.condition}</p>
                        </div>
                      )}
                      {scannedCard.grade && (
                        <div>
                          <p className="text-muted-foreground">Grade</p>
                          <p className="font-medium" data-testid="text-grade">{scannedCard.grade}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CardScanner onScanComplete={(card) => setScannedCard(card)} />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-5 w-5 text-primary" />
                AI-Powered Recognition
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Instant Identification</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Automatically detects card name, set, year, and more
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Condition Assessment</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    AI analyzes card condition and estimates grade
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Variant Detection</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Recognizes parallels, holos, and special editions
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Real-Time Pricing</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Fetches current market values from multiple sources
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tips for Best Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Scan both front AND back for accurate brand detection</p>
              <p>• Use good lighting for clear card visibility</p>
              <p>• Capture the entire card in the frame</p>
              <p>• Avoid glare on holographic cards</p>
              <p>• Take photos straight-on, not at an angle</p>
              <p>• The back usually shows the manufacturer's brand</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
