import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { X, FileText, CheckCircle, Clock, Truck } from "lucide-react";
import { generateOrderPDF } from "@/lib/pdf-generator";
import type { Order } from "@shared/schema";

interface OrderDetailModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderDetailModal({ order, isOpen, onClose }: OrderDetailModalProps) {
  const handleExportPDF = async () => {
    try {
      await generateOrderPDF(order);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-5 w-5 text-yellow-600" />;
      case "in-progress": return <Clock className="h-5 w-5 text-blue-600" />;
      case "ready": return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "delivered": return <Truck className="h-5 w-5 text-gray-600" />;
      default: return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const customerInfo = order.customerInfo as any || {};

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="order-detail-modal">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Order Details - #{order.orderId}</DialogTitle>
          <Button variant="ghost" size="sm" onClick={onClose} data-testid="close-modal-button">
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Order Preview */}
          <div>
            <h3 className="text-lg font-medium mb-4">Order Preview</h3>
            <div className="bg-muted rounded-lg p-6 text-center">
              <div className="w-64 h-64 mx-auto mb-4 bg-gradient-to-b from-blue-50 to-blue-100 rounded-lg flex items-center justify-center">
                <div className="text-6xl">🎂</div>
              </div>
              
              <Button 
                onClick={handleExportPDF}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                data-testid="export-order-pdf-button"
              >
                <FileText className="mr-2 h-5 w-5" />
                Export PDF
              </Button>
            </div>
          </div>
          
          {/* Order Information */}
          <div className="space-y-6">
            {/* Customer Information */}
            <div>
              <h4 className="font-medium mb-3">Customer Information</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span data-testid="customer-name">{customerInfo.name || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email:</span>
                  <span data-testid="customer-email">{customerInfo.email || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone:</span>
                  <span data-testid="customer-phone">{customerInfo.phone || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery:</span>
                  <span data-testid="delivery-address">{customerInfo.address || "N/A"}</span>
                </div>
              </div>
            </div>
            
            {/* Order Details */}
            <div>
              <h4 className="font-medium mb-3">Order Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Product:</span>
                  <span>Custom Cake</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SKU:</span>
                  <span data-testid="order-sku">{order.skuId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total:</span>
                  <span className="font-medium" data-testid="order-total">${order.finalPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Date:</span>
                  <span>{new Date(order.createdAt!).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Date:</span>
                  <span>{customerInfo.deliveryDate || "TBD"}</span>
                </div>
              </div>
            </div>
            
            {/* Customizations */}
            {order.personalization && Object.keys(order.personalization).length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Customizations</h4>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(order.personalization).map(([key, value]) => (
                    <Badge key={key} variant="outline" data-testid={`customization-${key}`}>
                      {key}: {typeof value === 'object' && value !== null ? 
                        (value as any).value || (value as any).values?.join(', ') || 'Custom' 
                        : String(value)
                      }
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {/* Special Instructions */}
            {order.specialInstructions && (
              <div>
                <h4 className="font-medium mb-3">Special Instructions</h4>
                <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg" data-testid="special-instructions">
                  {order.specialInstructions}
                </p>
              </div>
            )}
            
            {/* Order Status */}
            <div>
              <h4 className="font-medium mb-3">Order Status</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <div>
                    <div className="font-medium">Order Confirmed</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(order.createdAt!).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <div className="font-medium flex items-center space-x-2">
                      <span className="capitalize">{order.status.replace('-', ' ')}</span>
                      <Badge 
                        variant={order.status === 'delivered' ? 'default' : 'secondary'}
                        data-testid="current-status"
                      >
                        Current
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {order.status === 'delivered' ? 'Completed' : 'In progress'}
                    </div>
                  </div>
                </div>
                
                {order.status !== 'delivered' && (
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-medium text-muted-foreground">Delivery</div>
                      <div className="text-xs text-muted-foreground">
                        Estimated: {customerInfo.deliveryDate || "TBD"}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
