import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";
import type { SkuConfig, PersonalizationOptions } from "@shared/schema";

interface AdminSkuFormProps {
  editingConfig?: SkuConfig | null;
  onClose: () => void;
}

export default function AdminSkuForm({ editingConfig, onClose }: AdminSkuFormProps) {
  const [formData, setFormData] = useState({
    skuId: "",
    sameDayCake: false,
    personalizedCake: false,
    basePrice: "",
  });
  
  const [options, setOptions] = useState<PersonalizationOptions>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (editingConfig) {
      setFormData({
        skuId: editingConfig.skuId,
        sameDayCake: editingConfig.sameDayCake || false,
        personalizedCake: editingConfig.personalizedCake || false,
        basePrice: editingConfig.basePrice,
      });
      setOptions(editingConfig.options || {});
    }
  }, [editingConfig]);

  const createMutation = useMutation({
    mutationFn: (data: any) =>
      fetch("/api/sku-configs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sku-configs"] });
      toast({
        title: "Success",
        description: "SKU configuration created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create SKU configuration",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) =>
      fetch(`/api/sku-configs/${editingConfig?.skuId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sku-configs"] });
      toast({
        title: "Success",
        description: "SKU configuration updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update SKU configuration",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      basePrice: formData.basePrice,
      options: formData.personalizedCake ? options : {},
    };

    if (editingConfig) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  const ServingSizeManager = ({ servings, onUpdate }: { servings: any[], onUpdate: (servings: any[]) => void }) => {
    const addServing = () => {
      const newServing = {
        name: '',
        displayName: '',
        priceModifier: 0,
        description: ''
      };
      onUpdate([...servings, newServing]);
    };
  
    const updateServing = (index: number, field: string, value: any) => {
      const updated = [...servings];
      updated[index] = { ...updated[index], [field]: value };
      onUpdate(updated);
    };
  
    const removeServing = (index: number) => {
      onUpdate(servings.filter((_, i) => i !== index));
    };
  
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Serving Sizes</Label>
          <Button type="button" variant="outline" size="sm" onClick={addServing}>
            <Plus className="w-4 h-4 mr-2" />Add Size
          </Button>
        </div>
        {servings.map((serving, index) => (
          <Card key={index} className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Size {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeServing(index)}
                  className="text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Name</Label>
                  <Input
                    value={serving.name || ''}
                    onChange={(e) => updateServing(index, 'name', e.target.value)}
                    placeholder="small"
                  />
                </div>
                <div>
                  <Label>Display Name</Label>
                  <Input
                    value={serving.displayName || ''}
                    onChange={(e) => updateServing(index, 'displayName', e.target.value)}
                    placeholder="Small (6 serves)"
                  />
                </div>
                <div>
                  <Label>Price Modifier ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={serving.priceModifier || 0}
                    onChange={(e) => updateServing(index, 'priceModifier', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Input
                    value={serving.description || ''}
                    onChange={(e) => updateServing(index, 'description', e.target.value)}
                    placeholder="Serves 6-8 people"
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const FlavorManager = ({ flavors, onUpdate }: { flavors: any[], onUpdate: (flavors: any[]) => void }) => {
    const addFlavor = () => {
      const newFlavor = {
        name: '',
        displayName: '',
        priceModifier: 0,
        color: '#8B4513'
      };
      onUpdate([...flavors, newFlavor]);
    };
  
    const updateFlavor = (index: number, field: string, value: any) => {
      const updated = [...flavors];
      updated[index] = { ...updated[index], [field]: value };
      onUpdate(updated);
    };
  
    const removeFlavor = (index: number) => {
      onUpdate(flavors.filter((_, i) => i !== index));
    };
  
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Flavors</Label>
          <Button type="button" variant="outline" size="sm" onClick={addFlavor}>
            <Plus className="w-4 h-4 mr-2" />Add Flavor
          </Button>
        </div>
        {flavors.map((flavor, index) => (
          <Card key={index} className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Flavor {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFlavor(index)}
                  className="text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Name</Label>
                  <Input
                    value={flavor.name || ''}
                    onChange={(e) => updateFlavor(index, 'name', e.target.value)}
                    placeholder="chocolate"
                  />
                </div>
                <div>
                  <Label>Display Name</Label>
                  <Input
                    value={flavor.displayName || ''}
                    onChange={(e) => updateFlavor(index, 'displayName', e.target.value)}
                    placeholder="Rich Chocolate"
                  />
                </div>
                <div>
                  <Label>Price Modifier ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={flavor.priceModifier || 0}
                    onChange={(e) => updateFlavor(index, 'priceModifier', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Color</Label>
                  <Input
                    type="color"
                    value={flavor.color || '#8B4513'}
                    onChange={(e) => updateFlavor(index, 'color', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const ToppingsManager = ({ toppings, onUpdate }: { toppings: any[], onUpdate: (toppings: any[]) => void }) => {
    const addTopping = () => {
      const newTopping = {
        name: '',
        displayName: '',
        price: 0,
        color: '#FF6B6B'
      };
      onUpdate([...toppings, newTopping]);
    };
  
    const updateTopping = (index: number, field: string, value: any) => {
      const updated = [...toppings];
      updated[index] = { ...updated[index], [field]: value };
      onUpdate(updated);
    };
  
    const removeTopping = (index: number) => {
      onUpdate(toppings.filter((_, i) => i !== index));
    };
  
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Available Toppings</Label>
          <Button type="button" variant="outline" size="sm" onClick={addTopping}>
            <Plus className="w-4 h-4 mr-2" />Add Topping
          </Button>
        </div>
        {toppings.map((topping, index) => (
          <Card key={index} className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Topping {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeTopping(index)}
                  className="text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Name</Label>
                  <Input
                    value={topping.name || ''}
                    onChange={(e) => updateTopping(index, 'name', e.target.value)}
                    placeholder="sprinkles"
                  />
                </div>
                <div>
                  <Label>Display Name</Label>
                  <Input
                    value={topping.displayName || ''}
                    onChange={(e) => updateTopping(index, 'displayName', e.target.value)}
                    placeholder="Rainbow Sprinkles"
                  />
                </div>
                <div>
                  <Label>Price ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={topping.price || 0}
                    onChange={(e) => updateTopping(index, 'price', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Color</Label>
                  <Input
                    type="color"
                    value={topping.color || '#FF6B6B'}
                    onChange={(e) => updateTopping(index, 'color', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const updateOption = (optionType: keyof PersonalizationOptions, field: string, value: any) => {
    setOptions(prev => ({
      ...prev,
      [optionType]: {
        ...prev[optionType],
        [field]: value,
      },
    }));
  };

  const toggleOptionEnabled = (optionType: keyof PersonalizationOptions) => {
    setOptions(prev => ({
      ...prev,
      [optionType]: {
        ...prev[optionType],
        enabled: !prev[optionType]?.enabled,
        price: prev[optionType]?.price || 0,
        overlaySettings: prev[optionType]?.overlaySettings || {
          x: 0.5,
          y: 0.5,
          scale: 1,
          layerOrder: 1,
        },
      },
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="admin-sku-form">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="sku-id">SKU ID</Label>
            <Input
              id="sku-id"
              value={formData.skuId}
              onChange={(e) => setFormData(prev => ({ ...prev, skuId: e.target.value }))}
              placeholder="e.g., CAKE-BIRTH-001"
              required
              disabled={!!editingConfig}
              data-testid="sku-id-input"
            />
          </div>
          
          <div>
            <Label htmlFor="base-price">Base Price ($)</Label>
            <Input
              id="base-price"
              type="number"
              step="0.01"
              value={formData.basePrice}
              onChange={(e) => setFormData(prev => ({ ...prev, basePrice: e.target.value }))}
              placeholder="0.00"
              required
              data-testid="base-price-input"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="same-day"
              checked={formData.sameDayCake}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, sameDayCake: checked }))}
              data-testid="same-day-switch"
            />
            <Label htmlFor="same-day">Same Day Cake</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="personalized"
              checked={formData.personalizedCake}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, personalizedCake: checked }))}
              data-testid="personalized-switch"
            />
            <Label htmlFor="personalized">Personalized Cake</Label>
          </div>
        </CardContent>
      </Card>

      {/* Personalization Options */}
      {formData.personalizedCake && (
        <Card>
          <CardHeader>
            <CardTitle>Personalization Options</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="text" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="text">Text</TabsTrigger>
                <TabsTrigger value="image">Image</TabsTrigger>
                <TabsTrigger value="servings">Servings</TabsTrigger>
                <TabsTrigger value="flavor">Flavor</TabsTrigger>
                <TabsTrigger value="toppings">Toppings</TabsTrigger>
              </TabsList>
              
              {/* Text Options */}
              <TabsContent value="text" className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={options.text?.enabled || false}
                    onCheckedChange={() => toggleOptionEnabled('text')}
                    data-testid="text-enabled-switch"
                  />
                  <Label>Enable Text Customization</Label>
                </div>
                
                {options.text?.enabled && (
                  <div className="space-y-4 pl-6">
                    <div>
                      <Label>Price ($)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={options.text.price || 0}
                        onChange={(e) => updateOption('text', 'price', parseFloat(e.target.value) || 0)}
                        data-testid="text-price-input"
                      />
                    </div>
                    <div>
                      <Label>Max Length</Label>
                      <Input
                        type="number"
                        value={options.text.maxLength || 50}
                        onChange={(e) => updateOption('text', 'maxLength', parseInt(e.target.value) || 50)}
                        data-testid="text-max-length-input"
                      />
                    </div>
                    <div>
                      <Label>Available Colors (comma-separated hex codes)</Label>
                      <Input
                        value={options.text.colors?.join(', ') || ''}
                        onChange={(e) => updateOption('text', 'colors', e.target.value.split(',').map(c => c.trim()).filter(c => c))}
                        placeholder="#E91E63, #2196F3, #4CAF50"
                        data-testid="text-colors-input"
                      />
                    </div>
                    <div>
                      <Label>Layer Order</Label>
                      <Input
                        type="number"
                        value={options.text.overlaySettings?.layerOrder || 3}
                        onChange={(e) => updateOption('text', 'overlaySettings', {
                          ...options.text.overlaySettings,
                          layerOrder: parseInt(e.target.value) || 3
                        })}
                        data-testid="text-layer-order-input"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>
              
              {/* Image Options */}
              <TabsContent value="image" className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={options.image?.enabled || false}
                    onCheckedChange={() => toggleOptionEnabled('image')}
                    data-testid="image-enabled-switch"
                  />
                  <Label>Enable Image Upload</Label>
                </div>
                
                {options.image?.enabled && (
                  <div className="space-y-4 pl-6">
                    <div>
                      <Label>Price ($)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={options.image.price || 0}
                        onChange={(e) => updateOption('image', 'price', parseFloat(e.target.value) || 0)}
                        data-testid="image-price-input"
                      />
                    </div>
                    <div>
                      <Label>Layer Order</Label>
                      <Input
                        type="number"
                        value={options.image.overlaySettings?.layerOrder || 4}
                        onChange={(e) => updateOption('image', 'overlaySettings', {
                          ...options.image.overlaySettings,
                          layerOrder: parseInt(e.target.value) || 4
                        })}
                        data-testid="image-layer-order-input"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>
              
              {/* Servings Options */}
              <TabsContent value="servings" className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={options.servings?.enabled || false}
                    onCheckedChange={() => toggleOptionEnabled('servings')}
                    data-testid="servings-enabled-switch"
                  />
                  <Label>Enable Size Selection</Label>
                </div>
                
                {options.servings?.enabled && (
                  <div className="space-y-4 pl-6">
                    <ServingSizeManager
                      servings={options.servings.values as any[] || []}
                      onUpdate={(servings) => updateOption('servings', 'values', servings)}
                    />
                    <div>
                      <Label>Layer Order</Label>
                      <Input
                        type="number"
                        value={options.servings.overlaySettings?.layerOrder || 1}
                        onChange={(e) => updateOption('servings', 'overlaySettings', {
                          ...options.servings.overlaySettings,
                          layerOrder: parseInt(e.target.value) || 1
                        })}
                        data-testid="servings-layer-order-input"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>
              
              {/* Flavor Options */}
              <TabsContent value="flavor" className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={options.flavor?.enabled || false}
                    onCheckedChange={() => toggleOptionEnabled('flavor')}
                    data-testid="flavor-enabled-switch"
                  />
                  <Label>Enable Flavor Selection</Label>
                </div>
                
                {options.flavor?.enabled && (
                  <div className="space-y-4 pl-6">
                    <FlavorManager
                      flavors={options.flavor.values as any[] || []}
                      onUpdate={(flavors) => updateOption('flavor', 'values', flavors)}
                    />
                    <div>
                      <Label>Layer Order</Label>
                      <Input
                        type="number"
                        value={options.flavor.overlaySettings?.layerOrder || 1}
                        onChange={(e) => updateOption('flavor', 'overlaySettings', {
                          ...options.flavor.overlaySettings,
                          layerOrder: parseInt(e.target.value) || 1
                        })}
                        data-testid="flavor-layer-order-input"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>
              
              {/* Toppings Options */}
              <TabsContent value="toppings" className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={options.toppings?.enabled || false}
                    onCheckedChange={() => toggleOptionEnabled('toppings')}
                    data-testid="toppings-enabled-switch"
                  />
                  <Label>Enable Toppings</Label>
                </div>
                
                {options.toppings?.enabled && (
                  <div className="space-y-4 pl-6">
                    <ToppingsManager
                      toppings={options.toppings.values as any[] || []}
                      onUpdate={(toppings) => updateOption('toppings', 'values', toppings)}
                    />
                    <div>
                      <Label>Layer Order</Label>
                      <Input
                        type="number"
                        value={options.toppings.overlaySettings?.layerOrder || 2}
                        onChange={(e) => updateOption('toppings', 'overlaySettings', {
                          ...options.toppings.overlaySettings,
                          layerOrder: parseInt(e.target.value) || 2
                        })}
                        data-testid="toppings-layer-order-input"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3">
        <Button type="button" variant="outline" onClick={onClose} data-testid="cancel-button">
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={createMutation.isPending || updateMutation.isPending}
          data-testid="save-button"
        >
          {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save Configuration"}
        </Button>
      </div>
    </form>
  );
}
