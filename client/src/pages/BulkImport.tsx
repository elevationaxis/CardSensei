import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Download, Upload, FileSpreadsheet, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ImportResult {
  success: number;
  failed: number;
  errors: Array<{ row: number; error: string }>;
}

export default function BulkImport() {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("csv", file);
      
      const response = await fetch("/api/cards/bulk-import", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(errorData.error || errorData.details || `Upload failed: ${response.statusText}`);
      }
      
      return await response.json();
    },
    onSuccess: (data: ImportResult) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      
      if (data.success > 0) {
        toast({
          title: "Import successful!",
          description: `Successfully imported ${data.success} card(s).`,
        });
      }
      
      if (data.failed > 0) {
        toast({
          title: "Some imports failed",
          description: `${data.failed} card(s) could not be imported. Check details below.`,
          variant: "destructive",
        });
      }
      
      setImporting(false);
      setFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Import failed",
        description: error.message,
        variant: "destructive",
      });
      setImporting(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        toast({
          title: "Invalid file type",
          description: "Please select a CSV file",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleUpload = () => {
    if (!file) return;
    
    setImporting(true);
    uploadMutation.mutate(file);
  };

  const downloadTemplate = () => {
    const headers = [
      "name",
      "sport",
      "year",
      "player",
      "team",
      "brand",
      "manufacturer",
      "category",
      "subcategory",
      "rarity",
      "set",
      "setNumber",
      "cardNumber",
      "parallel",
      "variant",
      "serialNumber",
      "special",
      "condition",
      "grade",
      "estimatedValue",
      "marketPrice",
      "marketPriceSource",
      "frontImageUrl",
      "backImageUrl"
    ];
    
    const instructions = [
      "# Instructions:",
      "# - name is REQUIRED",
      "# - All other fields are optional",
      "# - special: Use semicolon (;) to separate multiple features, e.g., 'Autograph;Serial Numbered'",
      "# - estimatedValue: Enter numbers only (e.g., 150.50)",
      "# - marketPrice: Current market value in dollars (e.g., 175.00)",
      "# - marketPriceSource: Where the market price came from (e.g., 'TCGPlayer', 'eBay', 'Manual')",
      "# - frontImageUrl and backImageUrl: Leave blank for manual cards or provide full URLs",
      "",
    ];
    
    const exampleRow1 = [
      "Ken Griffey Jr. Rookie",
      "Baseball",
      "1989",
      "Ken Griffey Jr.",
      "Seattle Mariners",
      "Upper Deck",
      "Upper Deck",
      "Sports",
      "Baseball",
      "Rookie",
      "Upper Deck",
      "1",
      "1",
      "",
      "",
      "",
      "Rookie Card",
      "Mint",
      "PSA 10",
      "2450.00",
      "2550.00",
      "eBay",
      "",
      ""
    ];

    const exampleRow2 = [
      "Charizard Holo",
      "Pokemon",
      "1999",
      "Charizard",
      "",
      "Wizards of the Coast",
      "Nintendo",
      "TCG",
      "Pokemon",
      "Holo Rare",
      "Base Set",
      "",
      "4",
      "",
      "1st Edition",
      "",
      "Holographic;First Edition",
      "Near Mint",
      "PSA 9",
      "1875.00",
      "1925.00",
      "TCGPlayer",
      "",
      ""
    ];
    
    const csv = [
      ...instructions,
      headers.join(","),
      exampleRow1.join(","),
      exampleRow2.join(","),
    ].join("\n");
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "card-import-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-4xl font-bold mb-2">Bulk Import Cards</h1>
        <p className="text-muted-foreground">
          Upload a CSV file to add multiple cards to your collection at once
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            CSV Template
          </CardTitle>
          <CardDescription>
            Download the template to see the required format and column headers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={downloadTemplate}
            variant="outline"
            className="gap-2"
            data-testid="button-download-template"
          >
            <Download className="h-4 w-4" />
            Download CSV Template
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload CSV File
          </CardTitle>
          <CardDescription>
            Select a CSV file containing your card data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csv-file">CSV File</Label>
            <Input
              id="csv-file"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              disabled={importing}
              data-testid="input-csv-file"
            />
          </div>

          {file && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Selected file: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(2)} KB)
              </AlertDescription>
            </Alert>
          )}

          {importing && (
            <div className="space-y-2">
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div className="bg-primary h-full animate-pulse" style={{ width: "100%" }}></div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Processing your cards...
              </p>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={!file || importing}
            className="w-full gap-2"
            data-testid="button-upload-csv"
          >
            <Upload className="h-4 w-4" />
            {importing ? "Importing..." : "Import Cards"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Import Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm text-muted-foreground">Successful</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {result.success}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950 rounded-lg">
                <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                <div>
                  <p className="text-sm text-muted-foreground">Failed</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {result.failed}
                  </p>
                </div>
              </div>
            </div>

            {result.errors.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-medium">Errors:</h3>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {result.errors.map((err, idx) => (
                    <Alert key={idx} variant="destructive">
                      <AlertDescription>
                        <strong>Row {err.row}:</strong> {err.error}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
