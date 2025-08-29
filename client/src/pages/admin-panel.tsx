import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AdminSkuForm from "@/components/admin-sku-form";
import { Cake, Plus, Edit, Trash2, TrendingUp, Package, Palette, BarChart3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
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
            <Link href="/customer">
              <Button
                variant={currentPath === "/" || currentPath === "/customer" ? "default" : "ghost"}
                className="px-4 py-2 text-sm font-medium"
                data-testid="tab-customer"
              >
                Customer Portal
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

export default function AdminPanel() {
  const [location] = useLocation();
  const [editingConfig, setEditingConfig] = useState<SkuConfig | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: skuConfigs = [], isLoading } = useQuery<SkuConfig[]>({
    queryKey: ["/api/sku-configs"],
  });

  const deleteConfigMutation = useMutation({
    mutationFn: (skuId: string) =>
      fetch(`/api/sku-configs/${skuId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sku-configs"] });
      toast({
        title: "Success",
        description: "SKU configuration deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete SKU configuration",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (config: SkuConfig) => {
    setEditingConfig(config);
    setIsDialogOpen(true);
  };

  const handleDelete = (skuId: string) => {
    if (confirm("Are you sure you want to delete this SKU configuration?")) {
      deleteConfigMutation.mutate(skuId);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingConfig(null);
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPath={location} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">Admin Panel</h1>
            <p className="text-muted-foreground">Manage categories, SKUs, and configuration</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="shadow-md"
                data-testid="new-category-button"
                onClick={() => setEditingConfig(null)}
              >
                <Plus className="mr-2 h-5 w-5" />
                New SKU Config
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingConfig ? "Edit SKU Configuration" : "Create New SKU Configuration"}
                </DialogTitle>
              </DialogHeader>
              <AdminSkuForm 
                editingConfig={editingConfig}
                onClose={handleDialogClose}
              />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* SKU Management */}
          <div className="lg:col-span-2">
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle>SKU Configurations</CardTitle>
              </CardHeader>
              <CardContent>
                {skuConfigs.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No SKU configurations</h3>
                    <p className="text-muted-foreground mb-4">Get started by creating your first SKU configuration.</p>
                    <Button onClick={() => setIsDialogOpen(true)} data-testid="create-first-sku">
                      <Plus className="mr-2 h-4 w-4" />
                      Create SKU Config
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {skuConfigs.map((config) => (
                      <div key={config.skuId} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-medium text-lg" data-testid={`sku-title-${config.skuId}`}>
                              {config.skuId}
                            </h3>
                            <p className="text-sm text-muted-foreground">Base price: ${config.basePrice}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant={config.personalizedCake ? "default" : "secondary"}
                              data-testid={`sku-status-${config.skuId}`}
                            >
                              {config.personalizedCake ? "Personalized" : "Standard"}
                            </Badge>
                            {config.sameDayCake && (
                              <Badge variant="outline" data-testid={`same-day-${config.skuId}`}>
                                Same Day
                              </Badge>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(config)}
                              data-testid={`edit-sku-${config.skuId}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(config.skuId)}
                              className="text-destructive hover:text-destructive"
                              data-testid={`delete-sku-${config.skuId}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        
                        {/* Configuration Summary */}
                        <div className="ml-4 space-y-2">
                          <div className="text-sm">
                            <span className="text-muted-foreground">Personalization Options: </span>
                            <span className="font-medium">
                              {config.options ? Object.keys(config.options).filter(key => 
                                config.options?.[key as keyof typeof config.options]?.enabled
                              ).length : 0} enabled
                            </span>
                          </div>
                          {config.options && (
                            <div className="flex flex-wrap gap-1">
                              {Object.entries(config.options).map(([key, option]) => {
                                if (option?.enabled) {
                                  return (
                                    <Badge key={key} variant="outline" className="text-xs">
                                      {key}
                                    </Badge>
                                  );
                                }
                                return null;
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Statistics */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={() => setIsDialogOpen(true)}
                  data-testid="quick-add-sku"
                >
                  <Package className="mr-3 h-5 w-5 text-primary" />
                  Add SKU Configuration
                </Button>
                <Button variant="ghost" className="w-full justify-start" data-testid="quick-decorations">
                  <Palette className="mr-3 h-5 w-5 text-secondary" />
                  Decoration Library
                </Button>
                <Button variant="ghost" className="w-full justify-start" data-testid="quick-analytics">
                  <BarChart3 className="mr-3 h-5 w-5 text-green-600" />
                  Sales Analytics
                </Button>
              </CardContent>
            </Card>

            {/* Configuration Stats */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total SKUs</span>
                  <span className="font-medium" data-testid="total-skus">{skuConfigs.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Personalized</span>
                  <span className="font-medium" data-testid="personalized-count">
                    {skuConfigs.filter(config => config.personalizedCake).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Same Day Available</span>
                  <span className="font-medium" data-testid="same-day-count">
                    {skuConfigs.filter(config => config.sameDayCake).length}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg. Base Price</span>
                  <span className="font-medium" data-testid="avg-price">
                    ${skuConfigs.length > 0 
                      ? (skuConfigs.reduce((sum, config) => sum + parseFloat(config.basePrice), 0) / skuConfigs.length).toFixed(2)
                      : "0.00"
                    }
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm">SKU configuration created</p>
                    <p className="text-xs text-muted-foreground">Just now</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm">Personalization options updated</p>
                    <p className="text-xs text-muted-foreground">5 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm">Price configuration changed</p>
                    <p className="text-xs text-muted-foreground">1 hour ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
