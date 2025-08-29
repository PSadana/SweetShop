import { useEffect, useRef, useState } from "react";
import { renderCakeWithLayers } from "@/lib/canvas-renderer";
import type { SkuConfig, PersonalizationSelection } from "@shared/schema";

interface CakePreviewProps {
  skuConfig: SkuConfig;
  selectedOptions: PersonalizationSelection;
  className?: string;
}

export default function CakePreview({ skuConfig, selectedOptions, className = "" }: CakePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const renderPreview = async () => {
      setIsLoading(true);
      try {
        await renderCakeWithLayers(canvasRef.current!, skuConfig, selectedOptions);
      } catch (error) {
        console.error("Failed to render cake preview:", error);
      } finally {
        setIsLoading(false);
      }
    };

    renderPreview();
  }, [skuConfig, selectedOptions]);

  return (
    <div className={`relative ${className}`} data-testid="cake-preview-container">
      {isLoading && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10 rounded-lg">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}
      
      <div className="bg-gradient-to-b from-blue-50 to-blue-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="max-w-full h-auto rounded-lg"
          data-testid="cake-canvas"
        />
      </div>
      
      <div className="absolute bottom-2 right-2 bg-background/90 px-2 py-1 rounded text-xs text-muted-foreground">
        Live Preview
      </div>
    </div>
  );
}
