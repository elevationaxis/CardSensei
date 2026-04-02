import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCardSchema, type Card as CardType } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Save } from "lucide-react";
import { z } from "zod";
import { useEffect } from "react";

const editCardSchema = insertCardSchema.extend({
  estimatedValue: z.coerce.number().optional().nullable(),
}).partial({
  frontImageUrl: true,
  backImageUrl: true,
});

type EditCardForm = z.infer<typeof editCardSchema>;

export default function EditCard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const params = useParams();
  const cardId = params.id;

  const { data: card, isLoading } = useQuery<CardType>({
    queryKey: ["/api/cards", cardId],
    enabled: !!cardId,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EditCardForm>({
    resolver: zodResolver(editCardSchema),
  });

  useEffect(() => {
    if (card) {
      Object.entries(card).forEach(([key, value]) => {
        if (key !== 'id' && key !== 'scannedAt') {
          setValue(key as keyof EditCardForm, value);
        }
      });
    }
  }, [card, setValue]);

  const updateCardMutation = useMutation({
    mutationFn: async (data: EditCardForm) => {
      return await apiRequest("PATCH", `/api/cards/${cardId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cards", cardId] });
      toast({
        title: "Card updated successfully!",
        description: "Your changes have been saved.",
      });
      setLocation("/collection");
    },
    onError: (error) => {
      toast({
        title: "Failed to update card",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EditCardForm) => {
    updateCardMutation.mutate(data);
  };

  const category = watch("category");
  const sport = watch("sport");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/collection")}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold">Edit Card</h1>
          <p className="text-muted-foreground mt-1">
            Update card details in your collection
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Card Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Card Name *</Label>
                  <Input
                    id="name"
                    {...register("name")}
                    placeholder="e.g., Mike Trout Rookie"
                    data-testid="input-name"
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sport">Sport/Type</Label>
                  <Input
                    id="sport"
                    {...register("sport")}
                    placeholder="e.g., Baseball, Pokemon, Magic"
                    data-testid="input-sport"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="player">Player/Character</Label>
                  <Input
                    id="player"
                    {...register("player")}
                    placeholder="e.g., Mike Trout, Charizard"
                    data-testid="input-player"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    {...register("year")}
                    placeholder="e.g., 2011"
                    data-testid="input-year"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="team">Team</Label>
                  <Input
                    id="team"
                    {...register("team")}
                    placeholder="e.g., Los Angeles Angels"
                    data-testid="input-team"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand">Brand</Label>
                  <Input
                    id="brand"
                    {...register("brand")}
                    placeholder="e.g., Topps, Panini"
                    data-testid="input-brand"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manufacturer">Manufacturer</Label>
                  <Input
                    id="manufacturer"
                    {...register("manufacturer")}
                    placeholder="e.g., Topps Company"
                    data-testid="input-manufacturer"
                  />
                </div>
              </div>
            </div>

            {/* Categorization */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Categorization</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    {...register("category")}
                    placeholder="e.g., Rookie Card, Insert"
                    data-testid="input-category"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subcategory">Subcategory</Label>
                  <Input
                    id="subcategory"
                    {...register("subcategory")}
                    placeholder="e.g., Rookie Patch Auto"
                    data-testid="input-subcategory"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rarity">Rarity</Label>
                  <Input
                    id="rarity"
                    {...register("rarity")}
                    placeholder="e.g., Rare, Ultra Rare"
                    data-testid="input-rarity"
                  />
                </div>
              </div>
            </div>

            {/* Set Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Set Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="set">Set Name</Label>
                  <Input
                    id="set"
                    {...register("set")}
                    placeholder="e.g., 2011 Topps Update"
                    data-testid="input-set"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="setNumber">Set Number</Label>
                  <Input
                    id="setNumber"
                    {...register("setNumber")}
                    placeholder="e.g., #US175"
                    data-testid="input-set-number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    {...register("cardNumber")}
                    placeholder="e.g., #27"
                    data-testid="input-card-number"
                  />
                </div>
              </div>
            </div>

            {/* Variants & Special Features */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Variants & Features</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="parallel">Parallel</Label>
                  <Input
                    id="parallel"
                    {...register("parallel")}
                    placeholder="e.g., Silver Prizm, Gold Refractor"
                    data-testid="input-parallel"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="variant">Variant</Label>
                  <Input
                    id="variant"
                    {...register("variant")}
                    placeholder="e.g., 1st Edition, SP"
                    data-testid="input-variant"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serialNumber">Serial Number</Label>
                  <Input
                    id="serialNumber"
                    {...register("serialNumber")}
                    placeholder="e.g., 15/99, 1/1"
                    data-testid="input-serial-number"
                  />
                </div>
              </div>
            </div>

            {/* Condition & Value */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Condition & Value</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="condition">Condition</Label>
                  <Input
                    id="condition"
                    {...register("condition")}
                    placeholder="e.g., Near Mint, Mint"
                    data-testid="input-condition"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grade">Grade</Label>
                  <Input
                    id="grade"
                    {...register("grade")}
                    placeholder="e.g., PSA 10, BGS 9.5"
                    data-testid="input-grade"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimatedValue">Estimated Value ($)</Label>
                  <Input
                    id="estimatedValue"
                    type="number"
                    step="0.01"
                    {...register("estimatedValue")}
                    placeholder="e.g., 150.00"
                    data-testid="input-estimated-value"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/collection")}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateCardMutation.isPending || isLoading}
                data-testid="button-save"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateCardMutation.isPending ? "Saving..." : isLoading ? "Loading..." : "Update Card"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
