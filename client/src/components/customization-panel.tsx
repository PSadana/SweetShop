import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Upload, Trash2 } from "lucide-react";
import type { SkuConfig, PersonalizationSelection } from "@shared/schema";

interface CustomizationPanelProps {
  skuConfig: SkuConfig;
  selectedOptions: PersonalizationSelection;
  onOptionChange: (optionType: keyof PersonalizationSelection, value: any) => void;
  className?: string;
}

export default function CustomizationPanel({
  skuConfig,
  selectedOptions,
  onOptionChange,
  className = ""
}: CustomizationPanelProps) {
  const { options } = skuConfig;

  const handleTextChange = (field: string, value: string | number) => {
    const currentText = selectedOptions.text || {
      value: "",
      color: "#E91E63",
      font: "Script Elegant",
      price: options?.text?.price || 0,
      overlaySettings: options?.text?.overlaySettings || { x: 0.5, y: 0.4, scale: 1, layerOrder: 3 }
    };

    onOptionChange('text', {
      ...currentText,
      [field]: value
    });
  };

  const handleServingChange = (size: string) => {
    if (!options?.servings?.values) return;
    
    const sizeData = (options.servings.values as any[]).find(s => s.size === size);
    if (!sizeData) return;

    onOptionChange('servings', {
      value: size,
      size: sizeData.size,
      price: sizeData.price,
      overlaySettings: options.servings.overlaySettings || { x: 0, y: 0, scale: 1, layerOrder: 1 }
    });
  };

  const handleFlavorChange = (flavor: string) => {
    if (!options?.flavor?.values) return;
    
    const flavorData = (options.flavor.values as any[]).find(f => f.name === flavor);
    if (!flavorData) return;

    onOptionChange('flavor', {
      values: [flavor],
      colors: [flavorData.color],
      price: flavorData.price,
      overlaySettings: options.flavor.overlaySettings || { x: 0, y: 0, scale: 1, layerOrder: 1 }
    });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        onOptionChange('image', {
          url: imageUrl,
          price: options?.image?.price || 0,
          overlaySettings: options?.image?.overlaySettings || { x: 0.5, y: 0.6, scale: 1, layerOrder: 4 }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => {
    onOptionChange('image', null);
  };

  const handleTextRemove = () => {
    onOptionChange('text', null);
  };

  const handleToppingToggle = (toppingName: string, checked: boolean) => {
    if (!options?.toppings?.values) return;
    
    const currentToppings = selectedOptions.toppings || {
      values: [],
      positions: [],
      price: 0,
      overlaySettings: options.toppings.overlaySettings || { x: 0.5, y: 0.3, scale: 1, layerOrder: 2 }
    };

    let newValues = [...currentToppings.values];
    let newPrice = currentToppings.price;

    if (checked) {
      if (!newValues.includes(toppingName)) {
        newValues.push(toppingName);
        const toppingData = (options.toppings.values as any[]).find(t => t.name === toppingName);
        if (toppingData) {
          newPrice += toppingData.price;
        }
      }
    } else {
      newValues = newValues.filter(v => v !== toppingName);
      const toppingData = (options.toppings.values as any[]).find(t => t.name === toppingName);
      if (toppingData) {
        newPrice -= toppingData.price;
      }
    }

    onOptionChange('toppings', {
      ...currentToppings,
      values: newValues,
      price: Math.max(0, newPrice)
    });
  };

  return (
    <div className={`space-y-6 ${className}`} data-testid="customization-panel">
      {/* Cake Base Selection */}
      {options?.flavor?.enabled && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Choose Your Base</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {(options.flavor.values as any[])?.map((flavor) => (
                <Button
                  key={flavor.name}
                  variant={selectedOptions.flavor?.values?.[0] === flavor.name ? "default" : "outline"}
                  className="p-4 h-auto text-left flex-col items-start"
                  onClick={() => handleFlavorChange(flavor.name)}
                  data-testid={`flavor-${flavor.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="font-medium">{flavor.name}</div>
                  <div className="text-sm text-muted-foreground">Rich {flavor.name.toLowerCase()} sponge</div>
                  <div className="text-sm font-medium text-primary">
                    {flavor.price > 0 ? `+$${flavor.price}` : '+$0'}
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Size Selection */}
      {options?.servings?.enabled && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Size</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-3">
              {(options.servings.values as any[])?.map((serving) => (
                <Button
                  key={serving.size}
                  variant={selectedOptions.servings?.size === serving.size ? "default" : "outline"}
                  className="flex-1 p-4 h-auto text-center flex-col"
                  onClick={() => handleServingChange(serving.size)}
                  data-testid={`size-${serving.size.replace(/"/g, 'inch')}`}
                >
                  <div className="font-medium">{serving.size}</div>
                  <div className="text-xs text-muted-foreground">Serves {serving.serves}</div>
                  <div className="text-sm font-medium text-foreground">${serving.price}</div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Image Customization */}
      {options?.image?.enabled && (
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Custom Image</CardTitle>
              {selectedOptions.image && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleImageRemove}
                  className="text-destructive hover:text-destructive"
                  data-testid="remove-image-button"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selectedOptions.image ? (
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Upload Custom Image</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add a personal photo or design to your cake
                </p>
                <Label htmlFor="image-upload" className="cursor-pointer">
                  <Button type="button" data-testid="upload-image-button">
                    <Upload className="w-4 h-4 mr-2" />
                    Choose Image
                  </Button>
                </Label>
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                  data-testid="image-upload-input"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Supported: JPG, PNG, GIF (max 5MB)
                </p>
                <p className="text-sm font-medium text-primary mt-2">
                  +${options.image.price.toFixed(2)}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={selectedOptions.image.url}
                    alt="Custom cake image"
                    className="w-full h-48 object-cover rounded-lg border"
                    data-testid="uploaded-image-preview"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleImageRemove}
                    className="absolute top-2 right-2"
                    data-testid="remove-image-overlay"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="text-center">
                  <Label htmlFor="image-replace" className="cursor-pointer">
                    <Button variant="outline" type="button" data-testid="replace-image-button">
                      Replace Image
                    </Button>
                  </Label>
                  <Input
                    id="image-replace"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Text Customization */}
      {options?.text?.enabled && (
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Custom Message</CardTitle>
              {selectedOptions.text && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleTextRemove}
                  className="text-destructive hover:text-destructive"
                  data-testid="remove-text-button"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="message-text">Message Text</Label>
              <Input
                id="message-text"
                placeholder="Enter your message"
                value={selectedOptions.text?.value || ""}
                onChange={(e) => handleTextChange('value', e.target.value)}
                maxLength={options.text.maxLength || 50}
                data-testid="text-input"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {(selectedOptions.text?.value || "").length} / {options.text.maxLength || 50} characters
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="font-style">Font Style</Label>
                <Select 
                  value={selectedOptions.text?.font || "Script Elegant"} 
                  onValueChange={(value) => handleTextChange('font', value)}
                >
                  <SelectTrigger id="font-style" data-testid="font-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Script Elegant">Script Elegant</SelectItem>
                    <SelectItem value="Sans Serif Bold">Sans Serif Bold</SelectItem>
                    <SelectItem value="Handwritten">Handwritten</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Text Color</Label>
                <div className="flex space-x-2 mt-2">
                  {options.text.colors?.map((color, index) => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full border-2 ${
                        selectedOptions.text?.color === color ? 'border-primary' : 'border-border'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => handleTextChange('color', color)}
                      data-testid={`color-${index}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Decorations */}
      {options?.toppings?.enabled && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Decorations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {(options.toppings.values as any[])?.map((topping) => {
                const isSelected = selectedOptions.toppings?.values?.includes(topping.name) || false;
                
                return (
                  <label key={topping.name} className="relative cursor-pointer">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => handleToppingToggle(topping.name, checked as boolean)}
                      className="sr-only"
                      data-testid={`topping-${topping.name.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <div className={`p-4 border-2 rounded-lg transition-all ${
                      isSelected 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:border-primary/50'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{topping.name}</span>
                        <span className="text-2xl">{topping.icon}</span>
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">Premium decoration</div>
                      <div className="text-sm font-medium text-primary">+${topping.price.toFixed(2)}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Special Instructions */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Special Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Any special requests or dietary restrictions..."
            className="resize-none h-24"
            data-testid="special-instructions"
          />
        </CardContent>
      </Card>
    </div>
  );
}
