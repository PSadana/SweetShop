import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Heart, Clock, Cake } from "lucide-react";
import type { SkuConfig } from "@shared/schema";

interface NavigationProps {
  currentPath: string;
}

function Navigation({ currentPath }: NavigationProps) {
  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <Cake className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-medium text-foreground">CakeWorks</h1>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            <Link href="/products">
              <Button
                variant={currentPath === "/products" ? "default" : "ghost"}
                className="px-4 py-2 text-sm font-medium"
                data-testid="tab-products"
              >
                Browse Cakes
              </Button>
            </Link>
            <Link href="/customer">
              <Button
                variant={currentPath === "/" || currentPath === "/customer" ? "default" : "ghost"}
                className="px-4 py-2 text-sm font-medium"
                data-testid="tab-customer"
              >
                Customize
              </Button>
            </Link>
            <Link href="/admin">
              <Button
                variant={currentPath === "/admin" ? "default" : "ghost"}
                className="px-4 py-2 text-sm font-medium"
                data-testid="tab-admin"
              >
                Admin Panel
              </Button>
            </Link>
            <Link href="/operations">
              <Button
                variant={currentPath === "/operations" ? "default" : "ghost"}
                className="px-4 py-2 text-sm font-medium"
                data-testid="tab-operations"
              >
                Operations
              </Button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

function CakeCard({ cake }: { cake: SkuConfig }) {
  const getCakeTitle = (skuId: string) => {
    switch (skuId) {
      case "CAKE-BIRTH-001": return "Birthday Celebration Cake";
      case "CAKE-WEDD-001": return "Elegant Wedding Cake";
      case "CAKE-CHIL-001": return "Kids Fun Cake";
      default: return "Custom Cake";
    }
  };

  const getCakeDescription = (skuId: string) => {
    switch (skuId) {
      case "CAKE-BIRTH-001": return "Perfect for birthday celebrations with customizable text, decorations, and flavors";
      case "CAKE-WEDD-001": return "Elegant multi-tier wedding cake with premium decorations and luxury options";
      case "CAKE-CHIL-001": return "Fun and colorful cake designed specifically for children's parties";
      default: return "Fully customizable cake for any occasion";
    }
  };

  const getCakeIcon = (skuId: string) => {
    switch (skuId) {
      case "CAKE-BIRTH-001": return "🎂";
      case "CAKE-WEDD-001": return "👰";
      case "CAKE-CHIL-001": return "🎈";
      default: return "🍰";
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer group" data-testid={`cake-card-${cake.skuId}`}>
      <CardHeader className="relative">
        <div className="aspect-square bg-gradient-to-b from-blue-50 to-blue-100 dark:from-slate-800 dark:to-slate-900 rounded-lg flex items-center justify-center mb-4">
          <div className="text-6xl group-hover:scale-110 transition-transform">
            {getCakeIcon(cake.skuId)}
          </div>
        </div>
        {cake.sameDayCake && (
          <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground">
            <Clock className="w-3 h-3 mr-1" />
            Same Day
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <CardTitle className="text-lg" data-testid={`cake-title-${cake.skuId}`}>
            {getCakeTitle(cake.skuId)}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {getCakeDescription(cake.skuId)}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex text-yellow-500 text-sm">★★★★★</div>
          <span className="text-sm text-muted-foreground">(4.8)</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-primary" data-testid={`cake-price-${cake.skuId}`}>
              ${cake.basePrice}
            </span>
            <span className="text-sm text-muted-foreground ml-1">starting</span>
          </div>
          {cake.personalizedCake && (
            <Badge variant="outline">
              <Heart className="w-3 h-3 mr-1" />
              Customizable
            </Badge>
          )}
        </div>
        
        <div className="flex flex-wrap gap-1">
          {cake.options && Object.entries(cake.options).map(([key, option]) => {
            if (option?.enabled) {
              return (
                <Badge key={key} variant="secondary" className="text-xs">
                  {key}
                </Badge>
              );
            }
            return null;
          })}
        </div>
        
        <Link href={`/customer/${cake.skuId}`}>
          <Button className="w-full" data-testid={`customize-cake-${cake.skuId}`}>
            Customize This Cake
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function ProductListing() {
  const [location] = useLocation();
  
  const { data: cakes = [], isLoading } = useQuery<SkuConfig[]>({
    queryKey: ["/api/sku-configs"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation currentPath={location} />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPath={location} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4" data-testid="page-title">
            Choose Your Perfect Cake
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse our collection of artisan cakes, each fully customizable to make your celebration unforgettable
          </p>
        </div>

        {/* Filters */}
        <Card className="shadow-sm mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Search</label>
                <Input 
                  placeholder="Search cakes..." 
                  data-testid="search-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <Select>
                  <SelectTrigger data-testid="category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="birthday">Birthday</SelectItem>
                    <SelectItem value="wedding">Wedding</SelectItem>
                    <SelectItem value="kids">Kids</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <Select>
                  <SelectTrigger data-testid="price-filter">
                    <SelectValue placeholder="Any Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Price</SelectItem>
                    <SelectItem value="0-50">$0 - $50</SelectItem>
                    <SelectItem value="50-100">$50 - $100</SelectItem>
                    <SelectItem value="100+">$100+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Availability</label>
                <Select>
                  <SelectTrigger data-testid="availability-filter">
                    <SelectValue placeholder="All Cakes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cakes</SelectItem>
                    <SelectItem value="same-day">Same Day Available</SelectItem>
                    <SelectItem value="custom">Fully Customizable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cake Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {cakes.map((cake) => (
            <CakeCard key={cake.skuId} cake={cake} />
          ))}
        </div>

        {cakes.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎂</div>
            <h3 className="text-lg font-medium text-foreground mb-2">No cakes available</h3>
            <p className="text-muted-foreground">Check back later for our delicious cake collection.</p>
          </div>
        )}
      </main>
    </div>
  );
}