import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GripVertical, Eye, EyeOff } from "lucide-react";
import type { PersonalizationSelection } from "@shared/schema";

interface LayerManagerProps {
  selectedOptions: PersonalizationSelection;
  onLayerOrderChange: (optionType: keyof PersonalizationSelection, value: any) => void;
  className?: string;
}

interface LayerItem {
  id: string;
  name: string;
  layerOrder: number;
  visible: boolean;
  type: keyof PersonalizationSelection;
}

export default function LayerManager({ selectedOptions, onLayerOrderChange, className = "" }: LayerManagerProps) {
  // Convert selected options to layer items
  const layers: LayerItem[] = Object.entries(selectedOptions)
    .filter(([_, value]) => value && typeof value === 'object' && 'overlaySettings' in value)
    .map(([key, value]: [string, any]) => ({
      id: key,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      layerOrder: value.overlaySettings?.layerOrder || 0,
      visible: true,
      type: key as keyof PersonalizationSelection,
    }))
    .sort((a, b) => b.layerOrder - a.layerOrder); // Sort by layer order (highest first)

  const toggleLayerVisibility = (layerId: string) => {
    // This would toggle visibility in a real implementation
    console.log("Toggle visibility for layer:", layerId);
  };

  const moveLayer = (layerId: string, direction: 'up' | 'down') => {
    const layer = layers.find(l => l.id === layerId);
    if (!layer) return;

    const newLayerOrder = direction === 'up' ? layer.layerOrder + 1 : layer.layerOrder - 1;
    
    // Update the layer order in the selected options
    const currentOption = selectedOptions[layer.type];
    if (currentOption && typeof currentOption === 'object' && 'overlaySettings' in currentOption) {
      const updatedOption = {
        ...currentOption,
        overlaySettings: {
          ...currentOption.overlaySettings,
          layerOrder: newLayerOrder,
        }
      };
      onLayerOrderChange(layer.type, updatedOption);
    }
  };

  if (layers.length === 0) {
    return (
      <Card className={`shadow-sm ${className}`}>
        <CardHeader>
          <CardTitle className="text-lg">Layer Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">
            <p className="text-sm">No layers to manage</p>
            <p className="text-xs">Customize your cake to see layers here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`shadow-sm ${className}`} data-testid="layer-manager">
      <CardHeader>
        <CardTitle className="text-lg">Layer Management</CardTitle>
        <p className="text-sm text-muted-foreground">Drag to reorder layers from top to bottom</p>
      </CardHeader>
      <CardContent className="space-y-2">
        {layers.map((layer, index) => (
          <div
            key={layer.id}
            className="flex items-center justify-between p-3 bg-muted rounded-lg"
            data-testid={`layer-item-${layer.id}`}
          >
            <div className="flex items-center space-x-3">
              <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
              <div>
                <span className="text-sm font-medium">{layer.name}</span>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    Z: {layer.layerOrder}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    Layer {layers.length - index}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => moveLayer(layer.id, 'up')}
                disabled={index === 0}
                data-testid={`move-up-${layer.id}`}
              >
                ↑
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => moveLayer(layer.id, 'down')}
                disabled={index === layers.length - 1}
                data-testid={`move-down-${layer.id}`}
              >
                ↓
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleLayerVisibility(layer.id)}
                data-testid={`toggle-visibility-${layer.id}`}
              >
                {layer.visible ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
