import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckCircle2, XCircle, Loader2, Eye, Grid3x3, ImageIcon, Crop, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Card as CardType } from "@shared/schema";
import { useLocation } from "wouter";
import ImageCropper from "@/components/ImageCropper";
import BackImageUploader from "@/components/BackImageUploader";
import GridGuide from "@/components/GridGuide";

interface CropRegion {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CardWithBack {
  id: string;
  frontImage: string;
  backImage?: string;
  backFile?: File;
}

interface ScanTask {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  cardData: any;
  error: string | null;
  attempts: number;
}

interface BulkScanJob {
  id: string;
  status: string;
  totalCards: number;
  completedCards: number;
  failedCards: number;
}

type ScanMode = 'single' | 'multi' | 'manual';
type WorkflowStep = 'upload' | 'crop' | 'backs' | 'scanning' | 'results';

export default function BulkScan() {
  const [, setLocation] = useLocation();
  const [files, setFiles] = useState<File[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedCard, setSelectedCard] = useState<ScanTask | null>(null);
  const [scanMode, setScanMode] = useState<ScanMode>('multi');
  const [workflowStep, setWorkflowStep] = useState<WorkflowStep>('upload');
  const [selectedFileForCrop, setSelectedFileForCrop] = useState<File | null>(null);
  const [manualCrops, setManualCrops] = useState<{ file: File; crops: CropRegion[] }[]>([]);
  const [detectedCards, setDetectedCards] = useState<CardWithBack[]>([]);
  const { toast } = useToast();

  const { data: jobData, refetch } = useQuery({
    queryKey: ['/api/scan/bulk', jobId],
    queryFn: async () => {
      if (!jobId) return null;
      const response = await fetch(`/api/scan/bulk/${jobId}`);
      if (!response.ok) throw new Error('Failed to get job status');
      return response.json();
    },
    enabled: !!jobId,
    refetchInterval: (query) => {
      const data = query.state.data as any;
      if (!data?.job) return false;
      return data.job.status === 'processing' ? 2000 : false;
    }
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ 
      files, 
      mode, 
      crops,
      backImages 
    }: { 
      files: File[]; 
      mode: ScanMode; 
      crops?: { file: File; crops: CropRegion[] }[];
      backImages?: { [frontId: string]: File };
    }) => {
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));
      formData.append('mode', mode === 'manual' ? 'manual' : mode);
      
      if (mode === 'manual' && crops) {
        formData.append('crops', JSON.stringify(crops.map(c => ({
          fileName: c.file.name,
          crops: c.crops
        }))));
      }

      if (backImages) {
        Object.entries(backImages).forEach(([frontId, file]) => {
          formData.append(`back_${frontId}`, file);
        });
        formData.append('hasBackImages', 'true');
      }
      
      const response = await fetch('/api/scan/bulk', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Upload failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setJobId(data.jobId);
      setWorkflowStep('scanning');
      const modeText = data.mode === 'multi' 
        ? `Detected ${data.totalCards} cards from ${data.imagesProcessed} photos`
        : data.mode === 'manual'
        ? `Processing ${data.totalCards} manually selected cards`
        : `Processing ${data.totalCards} cards`;
      toast({
        title: "Scanning started!",
        description: modeText,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const detectCardsMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));
      formData.append('mode', 'detect-only');
      
      const response = await fetch('/api/scan/detect', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Detection failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      const cards: CardWithBack[] = data.detectedCards.map((card: any, idx: number) => ({
        id: `card-${idx}`,
        frontImage: card.croppedImageUrl,
      }));
      setDetectedCards(cards);
      setWorkflowStep('backs');
    },
    onError: (error: Error) => {
      toast({
        title: "Detection failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const confirmMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/scan/bulk/${jobId}/confirm`, {
        method: 'POST',
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Failed to import cards');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/cards'] });
      toast({
        title: "Cards imported!",
        description: `Successfully added ${data.imported} cards to your collection.`,
      });
      setLocation('/collection');
    }
  });

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/') || file.name.toLowerCase().endsWith('.heic')
    );
    
    if (droppedFiles.length === 0) {
      toast({
        title: "No images found",
        description: "Please drop image files only",
        variant: "destructive",
      });
      return;
    }
    
    setFiles(droppedFiles);
  }, [toast]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    setFiles(selectedFiles);
  };

  const handleUpload = () => {
    if (files.length === 0) return;
    
    if (scanMode === 'manual') {
      setSelectedFileForCrop(files[0]);
      setWorkflowStep('crop');
    } else {
      uploadMutation.mutate({ files, mode: scanMode });
    }
  };

  const handleCropComplete = (crops: CropRegion[]) => {
    if (!selectedFileForCrop) return;
    
    const newCrop = { file: selectedFileForCrop, crops };
    setManualCrops(prev => [...prev, newCrop]);
    
    const currentIndex = files.indexOf(selectedFileForCrop);
    if (currentIndex < files.length - 1) {
      setSelectedFileForCrop(files[currentIndex + 1]);
    } else {
      uploadMutation.mutate({ files, mode: 'manual', crops: [...manualCrops, newCrop] });
    }
  };

  const handleCropCancel = () => {
    if (manualCrops.length > 0) {
      uploadMutation.mutate({ files, mode: 'manual', crops: manualCrops });
    } else {
      setWorkflowStep('upload');
      setSelectedFileForCrop(null);
    }
  };

  const handleBacksComplete = (cardsWithBacks: CardWithBack[]) => {
    const backImages: { [frontId: string]: File } = {};
    cardsWithBacks.forEach(card => {
      if (card.backFile) {
        backImages[card.id] = card.backFile;
      }
    });
    uploadMutation.mutate({ files, mode: scanMode, backImages });
  };

  const handleSkipBacks = () => {
    uploadMutation.mutate({ files, mode: scanMode });
  };

  const resetScan = () => {
    setFiles([]);
    setJobId(null);
    setWorkflowStep('upload');
    setSelectedFileForCrop(null);
    setManualCrops([]);
    setDetectedCards([]);
  };

  const job: BulkScanJob | null = jobData?.job || null;
  const tasks: ScanTask[] = jobData?.tasks || [];
  const progress = job ? (job.completedCards + job.failedCards) / job.totalCards * 100 : 0;
  const isProcessing = job?.status === 'processing';
  const isCompleted = job?.status === 'completed';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Bulk Photo Scan</h1>
          <p className="text-muted-foreground mt-2">
            Upload photos of multiple cards and let AI identify them all at once
          </p>
        </div>
        {workflowStep !== 'upload' && (
          <Button variant="outline" onClick={resetScan} data-testid="button-start-over">
            <RotateCcw className="w-4 h-4 mr-2" />
            Start Over
          </Button>
        )}
      </div>

      {workflowStep === 'upload' && (
        <Card className="p-8">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Upload Card Photos</h2>
              <p className="text-sm text-muted-foreground">
                Choose a scanning mode and upload your card photos
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Scanning Mode</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  type="button"
                  variant={scanMode === 'multi' ? 'default' : 'outline'}
                  onClick={() => setScanMode('multi')}
                  className="h-auto flex-col gap-2 p-4"
                  data-testid="button-mode-multi"
                >
                  <Grid3x3 className="w-6 h-6" />
                  <div className="text-left w-full">
                    <div className="font-semibold">Auto-Detect Multiple</div>
                    <div className="text-xs opacity-80 font-normal">
                      AI automatically finds 8-12 cards per photo
                    </div>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant={scanMode === 'manual' ? 'default' : 'outline'}
                  onClick={() => setScanMode('manual')}
                  className="h-auto flex-col gap-2 p-4"
                  data-testid="button-mode-manual"
                >
                  <Crop className="w-6 h-6" />
                  <div className="text-left w-full">
                    <div className="font-semibold">Manual Crop</div>
                    <div className="text-xs opacity-80 font-normal">
                      Draw rectangles to select cards yourself
                    </div>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant={scanMode === 'single' ? 'default' : 'outline'}
                  onClick={() => setScanMode('single')}
                  className="h-auto flex-col gap-2 p-4"
                  data-testid="button-mode-single"
                >
                  <ImageIcon className="w-6 h-6" />
                  <div className="text-left w-full">
                    <div className="font-semibold">One Card Per Photo</div>
                    <div className="text-xs opacity-80 font-normal">
                      Each photo contains exactly one card
                    </div>
                  </div>
                </Button>
              </div>
            </div>

            {scanMode === 'multi' && (
              <GridGuide />
            )}

            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
              }`}
              data-testid="dropzone-bulk-scan"
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">
                Drag and drop photos here
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                or click below to select files (supports iPhone HEIC photos)
              </p>
              <input
                type="file"
                accept="image/*,.heic,.HEIC"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
                data-testid="input-file-upload"
              />
              <Button variant="outline" asChild data-testid="button-select-files">
                <label htmlFor="file-upload">Select Files</label>
              </Button>
            </div>

            {files.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {files.length} photo{files.length > 1 ? 's' : ''} selected
                  </p>
                  <Button
                    onClick={() => setFiles([])}
                    variant="ghost"
                    size="sm"
                    data-testid="button-clear-files"
                  >
                    Clear
                  </Button>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {files.slice(0, 8).map((file, idx) => (
                    <div key={idx} className="aspect-square rounded-lg bg-muted overflow-hidden">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Card ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {files.length > 8 && (
                    <div className="aspect-square rounded-lg bg-muted flex items-center justify-center">
                      <p className="text-sm text-muted-foreground">
                        +{files.length - 8} more
                      </p>
                    </div>
                  )}
                </div>
                <Button
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  className="w-full"
                  data-testid="button-start-scanning"
                >
                  {uploadMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : scanMode === 'manual' ? (
                    `Crop & Scan ${files.length} Photo${files.length > 1 ? 's' : ''}`
                  ) : (
                    `Scan ${files.length} Photo${files.length > 1 ? 's' : ''}`
                  )}
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {workflowStep === 'crop' && selectedFileForCrop && (
        <Card className="p-6">
          <div className="mb-4">
            <Badge variant="secondary">
              Photo {files.indexOf(selectedFileForCrop) + 1} of {files.length}
            </Badge>
          </div>
          <ImageCropper
            imageUrl={URL.createObjectURL(selectedFileForCrop)}
            onCropComplete={handleCropComplete}
            onCancel={handleCropCancel}
          />
        </Card>
      )}

      {workflowStep === 'backs' && detectedCards.length > 0 && (
        <Card className="p-6">
          <BackImageUploader
            cards={detectedCards}
            onComplete={handleBacksComplete}
            onSkip={handleSkipBacks}
          />
        </Card>
      )}

      {(workflowStep === 'scanning' || workflowStep === 'results') && jobId && job && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Scanning Progress</h2>
                <Badge variant={isCompleted ? "default" : "secondary"}>
                  {job.status}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>
                    {job.completedCards + job.failedCards} of {job.totalCards} cards processed
                  </span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} data-testid="progress-scan" />
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{job.completedCards}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-destructive">{job.failedCards}</p>
                  <p className="text-sm text-muted-foreground">Failed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {job.totalCards - (job.completedCards + job.failedCards)}
                  </p>
                  <p className="text-sm text-muted-foreground">Remaining</p>
                </div>
              </div>

              {isCompleted && (
                <Button
                  onClick={() => confirmMutation.mutate()}
                  disabled={confirmMutation.isPending || job.completedCards === 0}
                  className="w-full mt-4"
                  data-testid="button-import-cards"
                >
                  {confirmMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    `Import ${job.completedCards} Cards to Collection`
                  )}
                </Button>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Scanned Cards</h3>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover-elevate"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {task.status === 'completed' && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                    {task.status === 'failed' && (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    {(task.status === 'queued' || task.status === 'processing') && (
                      <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">
                        {task.cardData?.name || 'Processing...'}
                      </p>
                      {task.error && (
                        <p className="text-sm text-destructive">{task.error}</p>
                      )}
                      {task.cardData && (
                        <p className="text-sm text-muted-foreground">
                          {[task.cardData.year, task.cardData.player, task.cardData.set]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      )}
                    </div>
                  </div>
                  {task.status === 'completed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedCard(task)}
                      data-testid={`button-view-card-${task.id}`}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <Dialog open={!!selectedCard} onOpenChange={() => setSelectedCard(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedCard?.cardData?.name}</DialogTitle>
          </DialogHeader>
          {selectedCard?.cardData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Player</p>
                  <p className="font-medium">{selectedCard.cardData.player || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Year</p>
                  <p className="font-medium">{selectedCard.cardData.year || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Set</p>
                  <p className="font-medium">{selectedCard.cardData.set || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Condition</p>
                  <p className="font-medium">{selectedCard.cardData.condition || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Estimated Value</p>
                  <p className="font-medium">
                    {selectedCard.cardData.estimatedValue 
                      ? `$${selectedCard.cardData.estimatedValue.toFixed(2)}` 
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Card Number</p>
                  <p className="font-medium">{selectedCard.cardData.cardNumber || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
