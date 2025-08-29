import type { SkuConfig, PersonalizationSelection } from "@shared/schema";

interface LayerElement {
  type: 'base' | 'color' | 'flavor' | 'text' | 'topping' | 'decoration';
  layerOrder: number;
  render: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void | Promise<void>;
}

export async function renderCakeWithLayers(
  canvas: HTMLCanvasElement,
  skuConfig: SkuConfig,
  selectedOptions: PersonalizationSelection
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Collect all layers
  const layers: LayerElement[] = [];

  // Base cake layer (always present)
  layers.push({
    type: 'base',
    layerOrder: 1,
    render: (ctx, canvas) => renderBaseCake(ctx, canvas, selectedOptions)
  });

  // Cake color overlay
  if (selectedOptions.cakeColor) {
    layers.push({
      type: 'color',
      layerOrder: selectedOptions.cakeColor.overlaySettings?.layerOrder || 1.5,
      render: (ctx, canvas) => renderColorOverlay(ctx, canvas, selectedOptions.cakeColor!)
    });
  }

  // Flavor background overlay
  if (selectedOptions.flavor) {
    layers.push({
      type: 'flavor',
      layerOrder: selectedOptions.flavor.overlaySettings?.layerOrder || 1.8,
      render: (ctx, canvas) => renderFlavorOverlay(ctx, canvas, selectedOptions.flavor!)
    });
  }

  // Toppings layer
  if (selectedOptions.toppings && selectedOptions.toppings.values.length > 0) {
    layers.push({
      type: 'topping',
      layerOrder: selectedOptions.toppings.overlaySettings?.layerOrder || 2,
      render: (ctx, canvas) => renderToppings(ctx, canvas, selectedOptions.toppings!)
    });
  }

  // Image layer
  if (selectedOptions.image && selectedOptions.image.url) {
    layers.push({
      type: 'decoration',
      layerOrder: selectedOptions.image.overlaySettings?.layerOrder || 4,
      render: async (ctx, canvas) => await renderImage(ctx, canvas, selectedOptions.image!)
    });
  }

  // Text layer
  if (selectedOptions.text && selectedOptions.text.value) {
    layers.push({
      type: 'text',
      layerOrder: selectedOptions.text.overlaySettings?.layerOrder || 3,
      render: (ctx, canvas) => renderText(ctx, canvas, selectedOptions.text!)
    });
  }

  // Sort layers by order and render
  layers.sort((a, b) => a.layerOrder - b.layerOrder);
  
  for (const layer of layers) {
    await layer.render(ctx, canvas);
  }
}

function renderBaseCake(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, options: PersonalizationSelection) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(canvas.width, canvas.height) * 0.35;

  // Determine shape
  const shape = options.shape?.value || 'Round';
  
  // Base cake color (chocolate brown by default)
  let cakeColor = '#8B4513';
  if (options.flavor?.colors && options.flavor.colors.length > 0) {
    cakeColor = options.flavor.colors[0];
  }

  ctx.fillStyle = cakeColor;
  ctx.strokeStyle = '#654321';
  ctx.lineWidth = 3;

  switch (shape.toLowerCase()) {
    case 'round':
      // Draw circular cake
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Add some depth with a gradient
      const gradient = ctx.createRadialGradient(centerX - 20, centerY - 20, 0, centerX, centerY, radius);
      gradient.addColorStop(0, lightenColor(cakeColor, 0.3));
      gradient.addColorStop(1, cakeColor);
      ctx.fillStyle = gradient;
      ctx.fill();
      break;
      
    case 'square':
      const size = radius * 1.4;
      ctx.fillRect(centerX - size/2, centerY - size/2, size, size);
      ctx.strokeRect(centerX - size/2, centerY - size/2, size, size);
      break;
      
    case 'heart':
      drawHeart(ctx, centerX, centerY, radius);
      break;
      
    default:
      // Default to round
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
  }

  // Add frosting layer
  ctx.fillStyle = '#FFF8DC';
  ctx.strokeStyle = '#E6E6FA';
  ctx.lineWidth = 2;
  
  const frostingRadius = radius - 10;
  ctx.beginPath();
  ctx.arc(centerX, centerY, frostingRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function renderColorOverlay(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, colorOption: any) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(canvas.width, canvas.height) * 0.3;

  ctx.fillStyle = colorOption.value || '#FF69B4';
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function renderFlavorOverlay(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, flavorOption: any) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(canvas.width, canvas.height) * 0.25;

  if (flavorOption.colors && flavorOption.colors.length > 0) {
    ctx.fillStyle = flavorOption.colors[0];
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function renderToppings(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, toppingsOption: any) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const scale = toppingsOption.overlaySettings?.scale || 1;

  toppingsOption.values.forEach((toppingName: string, index: number) => {
    const angle = (index * Math.PI * 2) / toppingsOption.values.length;
    const distance = 40;
    const x = centerX + Math.cos(angle) * distance * scale;
    const y = centerY + Math.sin(angle) * distance * scale;

    // Render topping based on type
    switch (toppingName.toLowerCase()) {
      case 'birthday candles':
        renderCandles(ctx, x, y - 30, scale);
        break;
      case 'sugar flowers':
        renderFlowers(ctx, x, y, scale);
        break;
      case 'rainbow sprinkles':
        renderSprinkles(ctx, centerX, centerY, scale);
        break;
      case 'chocolate drizzle':
        renderChocolateDrizzle(ctx, canvas, scale);
        break;
    }
  });
}

function renderText(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, textOption: any) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const settings = textOption.overlaySettings;
  
  const x = centerX + (settings?.x - 0.5) * canvas.width * 0.8;
  const y = centerY + (settings?.y - 0.5) * canvas.height * 0.8;
  const scale = settings?.scale || 1;

  ctx.font = `${Math.round(20 * scale)}px ${getFontFamily(textOption.font)}`;
  ctx.fillStyle = textOption.color || '#E91E63';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Add text shadow for better readability
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;

  // Draw text with outline
  ctx.strokeText(textOption.value, x, y);
  ctx.fillText(textOption.value, x, y);
  
  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

// Helper rendering functions
function renderCandles(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  const candleWidth = 4 * scale;
  const candleHeight = 25 * scale;
  
  // Draw 3 candles
  for (let i = 0; i < 3; i++) {
    const candleX = x + (i - 1) * (candleWidth + 2);
    
    // Candle body
    ctx.fillStyle = '#FFEB3B';
    ctx.fillRect(candleX - candleWidth/2, y, candleWidth, candleHeight);
    
    // Flame
    ctx.fillStyle = '#FF5722';
    ctx.beginPath();
    ctx.ellipse(candleX, y - 2, 2 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderFlowers(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  const flowerRadius = 8 * scale;
  
  // Draw flower petals
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const petalX = x + Math.cos(angle) * flowerRadius * 0.6;
    const petalY = y + Math.sin(angle) * flowerRadius * 0.6;
    
    ctx.fillStyle = '#E91E63';
    ctx.beginPath();
    ctx.arc(petalX, petalY, flowerRadius * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Flower center
  ctx.fillStyle = '#FFC107';
  ctx.beginPath();
  ctx.arc(x, y, flowerRadius * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function renderSprinkles(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale: number) {
  const colors = ['#FF5722', '#4CAF50', '#2196F3', '#FF9800', '#9C27B0'];
  const sprinkleCount = 20;
  const spreadRadius = 60 * scale;

  for (let i = 0; i < sprinkleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * spreadRadius;
    const x = centerX + Math.cos(angle) * distance;
    const y = centerY + Math.sin(angle) * distance;
    
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillRect(-1 * scale, -4 * scale, 2 * scale, 8 * scale);
    ctx.restore();
  }
}

function renderChocolateDrizzle(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, scale: number) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(canvas.width, canvas.height) * 0.3;

  ctx.strokeStyle = '#8B4513';
  ctx.lineWidth = 3 * scale;
  ctx.lineCap = 'round';

  // Create wavy drizzle pattern
  for (let i = 0; i < 5; i++) {
    const startAngle = (i * Math.PI * 2) / 5;
    const startX = centerX + Math.cos(startAngle) * radius * 0.8;
    const startY = centerY + Math.sin(startAngle) * radius * 0.8;
    
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    // Create curved drizzle lines
    for (let j = 1; j <= 3; j++) {
      const endAngle = startAngle + (Math.PI / 6) * j;
      const endX = centerX + Math.cos(endAngle) * radius * (0.8 - j * 0.1);
      const endY = centerY + Math.sin(endAngle) * radius * (0.8 - j * 0.1);
      
      const controlX = (startX + endX) / 2 + (Math.random() - 0.5) * 20;
      const controlY = (startY + endY) / 2 + (Math.random() - 0.5) * 20;
      
      ctx.quadraticCurveTo(controlX, controlY, endX, endY);
    }
    
    ctx.stroke();
  }
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  
  ctx.moveTo(x, y + topCurveHeight);
  // Left curve
  ctx.bezierCurveTo(
    x, y, 
    x - size / 2, y, 
    x - size / 2, y + topCurveHeight
  );
  ctx.bezierCurveTo(
    x - size / 2, y + (size + topCurveHeight) / 2, 
    x, y + (size + topCurveHeight) / 2, 
    x, y + size
  );
  // Right curve
  ctx.bezierCurveTo(
    x, y + (size + topCurveHeight) / 2, 
    x + size / 2, y + (size + topCurveHeight) / 2, 
    x + size / 2, y + topCurveHeight
  );
  ctx.bezierCurveTo(
    x + size / 2, y, 
    x, y, 
    x, y + topCurveHeight
  );
  
  ctx.fill();
  ctx.stroke();
}

function getFontFamily(fontName: string): string {
  switch (fontName) {
    case 'Script Elegant':
      return 'cursive';
    case 'Sans Serif Bold':
      return 'Arial, sans-serif';
    case 'Handwritten':
      return 'Comic Sans MS, cursive';
    default:
      return 'Arial, sans-serif';
  }
}

function lightenColor(color: string, amount: number): string {
  // Simple color lightening function
  const hex = color.replace('#', '');
  const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + Math.round(255 * amount));
  const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + Math.round(255 * amount));
  const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + Math.round(255 * amount));
  
  return `rgb(${r}, ${g}, ${b})`;
}

export async function exportCanvasAsImage(canvas: HTMLCanvasElement): Promise<string> {
  return canvas.toDataURL('image/png');
}

export async function renderImage(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, imageOption: any) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const settings = imageOption.overlaySettings;
      
      const x = centerX + (settings?.x - 0.5) * canvas.width * 0.6;
      const y = centerY + (settings?.y - 0.5) * canvas.height * 0.6;
      const scale = settings?.scale || 0.5;
      
      const width = 80 * scale;
      const height = 80 * scale;
      
      // Add border/shadow for better visibility
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      
      // Draw image with rounded corners
      ctx.save();
      ctx.beginPath();
      const radius = 8;
      ctx.roundRect(x - width/2, y - height/2, width, height, radius);
      ctx.clip();
      
      ctx.drawImage(img, x - width/2, y - height/2, width, height);
      
      ctx.restore();
      
      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
      resolve();
    };
    img.onerror = () => resolve(); // Continue even if image fails to load
    img.src = imageOption.url;
  });
}

function downloadCanvasAsImage(canvas: HTMLCanvasElement, filename: string = 'cake-preview.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
