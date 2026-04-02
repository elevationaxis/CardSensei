import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Camera, 
  Zap, 
  TrendingUp, 
  Shield, 
  Clock, 
  Layers,
  ChevronRight,
  Star,
  CheckCircle2
} from "lucide-react";
import { useLocation } from "wouter";

import baseballCard from '@assets/generated_images/vintage_baseball_card_1989_eae2e6ad.png';
import pokemonCard from '@assets/generated_images/holographic_pokemon_card_4058634d.png';
import magicCard from '@assets/generated_images/vintage_magic_card_0c2b57bf.png';

export default function Landing() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Layers,
      title: "Multi-Card Detection",
      description: "Scan 8-12 cards in a single photo. Our AI automatically detects and identifies each card individually.",
      highlight: true
    },
    {
      icon: Zap,
      title: "10x Faster Cataloging",
      description: "Document 500 cards in minutes instead of hours. One group photo replaces 12 individual scans."
    },
    {
      icon: TrendingUp,
      title: "Real-Time Valuations",
      description: "Get instant market prices from multiple sources. Track your portfolio value over time."
    },
    {
      icon: Shield,
      title: "AI-Powered Accuracy",
      description: "Advanced image recognition identifies card details, condition, variants, and special features."
    },
    {
      icon: Camera,
      title: "iPhone Optimized",
      description: "Works seamlessly with iPhone photos including HEIC format. No conversion needed."
    },
    {
      icon: Clock,
      title: "Instant Organization",
      description: "Cards are automatically categorized by sport, set, year, and rarity as they're scanned."
    }
  ];

  const stats = [
    { value: "10x", label: "Faster Than Competitors" },
    { value: "12", label: "Cards Per Photo" },
    { value: "95%+", label: "Detection Accuracy" },
    { value: "20+", label: "Card Types Supported" }
  ];

  const testimonials = [
    {
      quote: "I documented my entire 2,000 card collection in one afternoon. Would have taken me weeks with other apps.",
      author: "Mike R.",
      role: "Sports Card Collector"
    },
    {
      quote: "The multi-card detection is a game changer. I just lay out a row of cards, snap a photo, and it gets them all.",
      author: "Sarah T.",
      role: "Pokemon TCG Enthusiast"
    },
    {
      quote: "Finally an app that understands collectors have BOXES of cards, not just a few at a time.",
      author: "David L.",
      role: "Vintage Card Dealer"
    }
  ];

  const cardTypes = [
    "Baseball", "Basketball", "Football", "Hockey", "Soccer",
    "Pokemon", "Magic: The Gathering", "Yu-Gi-Oh!", "Marvel", "Star Wars"
  ];

  return (
    <div className="min-h-screen">
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4" data-testid="badge-new-feature">
              NEW: Multi-Card Detection
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6" data-testid="text-hero-title">
              Catalog Your Entire Collection
              <span className="text-primary block mt-2">10x Faster</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8" data-testid="text-hero-subtitle">
              The only trading card app that scans <strong>8-12 cards from a single photo</strong>.
              Stop wasting hours on one-by-one scanning. Document thousands of cards in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => setLocation('/bulk-scan')}
                className="text-lg px-8"
                data-testid="button-start-scanning"
              >
                Start Scanning Free
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => setLocation('/collection')}
                data-testid="button-view-demo"
              >
                View Demo Collection
              </Button>
            </div>
          </div>

          <div className="relative mt-16">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
            <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
              <Card className="overflow-hidden transform rotate-[-3deg] hover-elevate">
                <img src={baseballCard} alt="Baseball card" className="w-full aspect-[3/4] object-cover" />
              </Card>
              <Card className="overflow-hidden transform scale-110 z-20 hover-elevate">
                <img src={pokemonCard} alt="Pokemon card" className="w-full aspect-[3/4] object-cover" />
              </Card>
              <Card className="overflow-hidden transform rotate-[3deg] hover-elevate">
                <img src={magicCard} alt="Magic card" className="w-full aspect-[3/4] object-cover" />
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 border-y bg-muted/30">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center" data-testid={`stat-${index}`}>
                <div className="text-4xl md:text-5xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-features-title">
              Built for Serious Collectors
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you have 100 cards or 10,000, our AI-powered platform makes managing your collection effortless.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className={`hover-elevate ${feature.highlight ? 'border-primary/50 bg-primary/5' : ''}`}
                data-testid={`card-feature-${index}`}
              >
                <CardContent className="p-6">
                  <div className={`inline-flex p-3 rounded-lg mb-4 ${feature.highlight ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-how-it-works">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">Three steps. Thousands of cards cataloged.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Lay Out Your Cards</h3>
              <p className="text-muted-foreground">
                Arrange 8-12 cards on a flat surface. No special lighting or setup required.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">Take One Photo</h3>
              <p className="text-muted-foreground">
                Snap a single photo with your phone. Our AI detects each card automatically.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Review & Import</h3>
              <p className="text-muted-foreground">
                Review the detected cards with names, sets, and values. Import to your collection instantly.
              </p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Button 
              size="lg" 
              onClick={() => setLocation('/bulk-scan')}
              data-testid="button-try-now"
            >
              Try Multi-Card Scanning Now
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="outline" className="mb-4">The Problem</Badge>
              <h2 className="text-3xl font-bold mb-4" data-testid="text-problem-title">
                Other Apps Make You Scan Cards One-by-One
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Traditional card scanning apps require you to photograph each card individually. 
                With a collection of 500 cards, that's 500 separate photos, uploads, and review sessions.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Clock className="h-5 w-5 text-destructive" />
                  <span>Hours of tedious one-by-one scanning</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Clock className="h-5 w-5 text-destructive" />
                  <span>500 cards = 500 individual photos</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Clock className="h-5 w-5 text-destructive" />
                  <span>Collections sit undocumented for years</span>
                </div>
              </div>
            </div>
            <div>
              <Badge variant="default" className="mb-4">Our Solution</Badge>
              <h2 className="text-3xl font-bold mb-4" data-testid="text-solution-title">
                Multi-Card Detection Changes Everything
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Card Sensei uses advanced AI to detect and identify multiple cards from a single photo.
                Scan entire rows or grids of cards at once.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>8-12 cards detected per photo</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>500 cards = ~50 group photos (minutes)</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>Document your entire collection today</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-testimonials-title">
              Loved by Collectors
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover-elevate" data-testid={`card-testimonial-${index}`}>
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4">"{testimonial.quote}"</p>
                  <div>
                    <div className="font-semibold">{testimonial.author}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-8" data-testid="text-supported-types">
            All Major Card Types Supported
          </h2>
          <div className="flex flex-wrap justify-center gap-2">
            {cardTypes.map((type, index) => (
              <Badge key={index} variant="outline" className="text-sm py-1 px-3" data-testid={`badge-type-${index}`}>
                {type}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-cta-title">
            Ready to Document Your Collection?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Join thousands of collectors who have already cataloged their cards with Card Sensei.
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => setLocation('/bulk-scan')}
            className="text-lg px-8"
            data-testid="button-get-started"
          >
            Get Started Free
            <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
          <p className="text-sm opacity-75 mt-4">No credit card required</p>
        </div>
      </section>

      <footer className="py-8 px-4 border-t">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-semibold">Card Sensei</div>
          <div className="text-sm text-muted-foreground">
            AI-Powered Trading Card Management
          </div>
        </div>
      </footer>
    </div>
  );
}
