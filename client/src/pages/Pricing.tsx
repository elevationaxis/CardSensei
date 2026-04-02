import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Zap, Crown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { SUBSCRIPTION_TIERS, type SubscriptionTier } from "@shared/schema";

const tierIcons: Record<SubscriptionTier, typeof Sparkles> = {
  free: Sparkles,
  hobbyist: Zap,
  pro: Crown,
};

const tierColors: Record<SubscriptionTier, string> = {
  free: "border-border",
  hobbyist: "border-primary/50",
  pro: "border-primary ring-2 ring-primary/20",
};

export default function Pricing() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const currentTier = (user?.subscriptionTier as SubscriptionTier) || "free";

  const handleSubscribe = (tier: SubscriptionTier) => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    
    if (tier === "free") return;
    
    // TODO: Integrate with Stripe checkout
    alert(`Stripe checkout for ${tier} plan coming soon!`);
  };

  const features: Record<SubscriptionTier, string[]> = {
    free: [
      "Catalog up to 100 cards",
      "Single-card photo mode",
      "Basic card identification",
      "Collection overview",
      "CSV export",
    ],
    hobbyist: [
      "Catalog up to 1,000 cards",
      "Multi-card detection (8-12 per photo)",
      "Manual crop mode",
      "Full AI identification",
      "Collection analytics",
      "Priority support",
    ],
    pro: [
      "Unlimited card cataloging",
      "Multi-card detection (8-12 per photo)",
      "Manual crop mode",
      "Dual-image analysis (front + back)",
      "Full AI identification",
      "Advanced market analytics",
      "Price alerts & tracking",
      "Bulk export tools",
      "Priority support",
      "Early access to new features",
    ],
  };

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Start free and upgrade as your collection grows. All plans include our AI-powered card recognition technology.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {(Object.keys(SUBSCRIPTION_TIERS) as SubscriptionTier[]).map((tier) => {
          const tierInfo = SUBSCRIPTION_TIERS[tier];
          const Icon = tierIcons[tier];
          const isCurrentTier = currentTier === tier;
          const isPro = tier === "pro";

          return (
            <Card 
              key={tier} 
              className={`relative flex flex-col ${tierColors[tier]} ${isPro ? "scale-105" : ""}`}
              data-testid={`card-tier-${tier}`}
            >
              {isPro && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-3 p-3 rounded-full bg-primary/10 w-fit">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">{tierInfo.name}</CardTitle>
                <CardDescription className="space-y-1">
                  {tier === "free" && "Perfect for getting started"}
                  {tier === "hobbyist" && "For growing collections"}
                  {tier === "pro" && (
                    <>
                      <div>For serious collectors & sellers</div>
                      <div className="text-xs font-medium text-primary">Best for collections over 1,000 cards or anyone selling online</div>
                    </>
                  )}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <div className="text-center mb-6">
                  <span className="text-4xl font-bold">${tierInfo.price}</span>
                  {tierInfo.price > 0 && <span className="text-muted-foreground">/month</span>}
                </div>

                <div className="space-y-3">
                  {features[tier].map((feature, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    {tierInfo.cardLimit === -1 ? (
                      <span className="font-medium text-foreground">Unlimited cards</span>
                    ) : (
                      <>
                        <span className="font-medium text-foreground">{tierInfo.cardLimit.toLocaleString()}</span> card limit
                      </>
                    )}
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={isCurrentTier ? "outline" : isPro ? "default" : "secondary"}
                  disabled={isCurrentTier || isLoading}
                  onClick={() => handleSubscribe(tier)}
                  data-testid={`button-subscribe-${tier}`}
                >
                  {isCurrentTier ? "Current Plan" : tier === "free" ? "Get Started" : "Subscribe"}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {isAuthenticated && user && (
        <div className="mt-12 text-center">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="text-lg">Your Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Cards in collection</span>
                <span className="font-medium">
                  {user.cardCount?.toLocaleString() || 0}
                  {SUBSCRIPTION_TIERS[currentTier].cardLimit !== -1 && (
                    <span className="text-muted-foreground">
                      {" "}/ {SUBSCRIPTION_TIERS[currentTier].cardLimit.toLocaleString()}
                    </span>
                  )}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
        <div className="max-w-2xl mx-auto space-y-6 text-left">
          <div>
            <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
            <p className="text-muted-foreground">Yes! You can cancel your subscription at any time. Your access will continue until the end of your billing period.</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">What happens to my cards if I downgrade?</h3>
            <p className="text-muted-foreground">Your cards are never deleted. If you exceed the new plan's limit, you'll still be able to view your collection but won't be able to add new cards until you're under the limit.</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">How accurate is the AI card recognition?</h3>
            <p className="text-muted-foreground">Our AI achieves over 95% accuracy on mainstream sets. For rare or obscure cards, you can always use manual edit mode to correct any details.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
