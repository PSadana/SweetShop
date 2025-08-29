import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import CakePreview from "@/components/cake-preview";
import CustomizationPanel from "@/components/customization-panel";
import { Cake, ShoppingCart } from "lucide-react";
import type { SkuConfig, PersonalizationSelection } from "@shared/schema";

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
                variant={currentPath === "/" || currentPath === "/products" ? "default" : "ghost"}
                className="px-4 py-2 text-sm font-medium"
                data-testid="tab-products"
              >
                Browse Cakes
              </Button>
            </Link>
            <Link href="/customer">
              <Button
                variant={currentPath.startsWith("/customer") ? "default" : "ghost"}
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

export default function CustomerPortal() {
  const [location] = useLocation();
  const params = useParams<{ skuId?: string }>();
  const [selectedOptions, setSelectedOptions] = useState<PersonalizationSelection>({});
  const [totalPrice, setTotalPrice] = useState<number>(0);

  const skuId = params.skuId || "CAKE-BIRTH-001";
  const { data: skuConfig, isLoading } = useQuery<SkuConfig>({
    queryKey: ["/api/sku-configs", skuId],
  });

  const getCakeTitle = (skuId: string): string => {
    switch (skuId) {
      case "CAKE-BIRTH-001": return "Birthday Celebration Cake";
      case "CAKE-WEDD-001": return "Elegant Wedding Cake";
      case "CAKE-CHIL-001": return "Kids Fun Cake";
      default: return "Custom Cake";
    }
  };

  // Calculate total price whenever options change
  useEffect(() => {
    if (skuConfig && selectedOptions) {
      let total = parseFloat(skuConfig.basePrice);
      
      Object.values(selectedOptions).forEach((option) => {
        if (option && typeof option === 'object' && 'price' in option) {
          total += option.price || 0;
        }
      });
      
      setTotalPrice(total);
    }
  }, [skuConfig, selectedOptions]);

  const handleOptionChange = (optionType: keyof PersonalizationSelection, value: any) => {
    setSelectedOptions(prev => ({
      ...prev,
      [optionType]: value
    }));
  };

  const handleAddToCart = async () => {
    if (!skuConfig) return;
    
    try {
      const cartData = {
        cartId: `cart-${Date.now()}`,
        skuId: skuConfig.skuId,
        basePrice: skuConfig.basePrice,
        finalPrice: totalPrice.toString(),
        personalization: selectedOptions
      };

      const response = await fetch("/api/carts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cartData),
      });

      if (response.ok) {
        alert("Added to cart successfully!");
      }
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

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

  if (!skuConfig) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation currentPath={location} />
        <div className="flex items-center justify-center min-h-[80vh]">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="pt-6 text-center">
              <h2 className="text-lg font-medium mb-2">Product Not Found</h2>
              <p className="text-muted-foreground">The requested cake configuration could not be found.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPath={location} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Product Header */}
        <div className="mb-8">
          <nav className="text-sm text-muted-foreground mb-4" data-testid="breadcrumb">
            <Link href="/"><span className="hover:text-foreground cursor-pointer">Home</span></Link> / 
            <Link href="/products"><span className="hover:text-foreground cursor-pointer">Cakes</span></Link> / 
            <span className="text-foreground">{getCakeTitle(skuConfig?.skuId || "")}</span>
          </nav>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="product-title">
            {getCakeTitle(skuConfig?.skuId || "")}
          </h1>
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="flex text-yellow-500 text-lg">★★★★★</div>
              <span className="text-sm text-muted-foreground ml-2">(127 reviews)</span>
            </div>
            <span className="text-sm text-muted-foreground" data-testid="product-sku">SKU: {skuConfig.skuId}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Cake Preview Section */}
          <div className="space-y-6">
            <Card className="shadow-md">
              <CardContent className="p-6">
                <h3 className="text-lg font-medium mb-4">Live Preview</h3>
                <CakePreview 
                  skuConfig={skuConfig}
                  selectedOptions={selectedOptions}
                  data-testid="cake-preview"
                />
                <div className="mt-4 text-center">
                  <p className="text-sm text-muted-foreground">Preview updates in real-time as you customize</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customization Panel */}
          <div className="space-y-6">
            {/* Pricing Card */}
            <Card className="shadow-md">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground" data-testid="total-price">
                      ${totalPrice.toFixed(2)}
                    </h2>
                    <p className="text-sm text-muted-foreground">Base price: ${skuConfig.basePrice}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Estimated delivery</p>
                    <p className="font-medium">Tomorrow, 2-4 PM</p>
                  </div>
                </div>
                
                {/* Price Breakdown */}
                <div className="border-t border-border pt-4 mb-6">
                  <h4 className="font-medium mb-2">Price Breakdown</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Base cake</span>
                      <span>${skuConfig.basePrice}</span>
                    </div>
                    {Object.entries(selectedOptions).map(([key, option]) => {
                      if (option && typeof option === 'object' && 'price' in option && option.price > 0) {
                        return (
                          <div key={key} className="flex justify-between text-muted-foreground">
                            <span>{key} (+)</span>
                            <span>${option.price.toFixed(2)}</span>
                          </div>
                        );
                      }
                      return null;
                    })}
                    <Separator className="my-2" />
                    <div className="flex justify-between font-medium">
                      <span>Total</span>
                      <span data-testid="breakdown-total">${totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleAddToCart}
                  className="w-full"
                  size="lg"
                  data-testid="add-to-cart-button"
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
              </CardContent>
            </Card>

            <CustomizationPanel
              skuConfig={skuConfig}
              selectedOptions={selectedOptions}
              onOptionChange={handleOptionChange}
              data-testid="customization-panel"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
