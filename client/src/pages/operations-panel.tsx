import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import OrderDetailModal from "@/components/order-detail-modal";
import { Cake, Plus, FileDown, Eye, FileText, Edit, Search, ShoppingBag, DollarSign, Clock, TrendingUp } from "lucide-react";
import { generateOrderPDF } from "@/lib/pdf-generator";
import type { Order } from "@shared/schema";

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

export default function OperationsPanel() {
  const [location] = useLocation();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesSearch = searchTerm === "" || 
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.customerInfo as any)?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.customerInfo as any)?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const handleExportPDF = async (order: Order) => {
    try {
      await generateOrderPDF(order);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "pending": return "secondary";
      case "in-progress": return "default";
      case "ready": return "outline";
      case "delivered": return "secondary";
      default: return "secondary";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "text-yellow-600 bg-yellow-100";
      case "in-progress": return "text-blue-600 bg-blue-100";
      case "ready": return "text-green-600 bg-green-100";
      case "delivered": return "text-gray-600 bg-gray-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  // Calculate statistics
  const stats = {
    totalOrders: orders.length,
    revenue: orders.reduce((sum, order) => sum + parseFloat(order.finalPrice), 0),
    pending: orders.filter(order => order.status === "pending").length,
    avgOrder: orders.length > 0 ? orders.reduce((sum, order) => sum + parseFloat(order.finalPrice), 0) / orders.length : 0,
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
            <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">Order Management</h1>
            <p className="text-muted-foreground">Track and manage all customer orders</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" className="shadow-sm" data-testid="export-orders-button">
              <FileDown className="mr-2 h-5 w-5" />
              Export Orders
            </Button>
            <Button className="shadow-md" data-testid="manual-order-button">
              <Plus className="mr-2 h-5 w-5" />
              Manual Order
            </Button>
          </div>
        </div>

        {/* Order Filters */}
        <Card className="shadow-sm mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger data-testid="status-filter">
                    <SelectValue placeholder="All Orders" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date Range</label>
                <Input type="date" data-testid="date-filter" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <Select>
                  <SelectTrigger data-testid="category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="birthday">Birthday Cakes</SelectItem>
                    <SelectItem value="wedding">Wedding Cakes</SelectItem>
                    <SelectItem value="custom">Custom Cakes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Customer</label>
                <Input 
                  placeholder="Search customer..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="customer-search"
                />
              </div>
              <div className="flex items-end">
                <Button className="w-full" data-testid="search-button">
                  <Search className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card className="shadow-md mb-8">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Customizations</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center">
                          <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
                          <h3 className="text-lg font-medium text-foreground mb-2">No orders found</h3>
                          <p className="text-muted-foreground">
                            {orders.length === 0 
                              ? "There are no orders yet."
                              : "No orders match your current filters."
                            }
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow key={order.orderId} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="font-medium text-primary" data-testid={`order-id-${order.orderId}`}>
                            #{order.orderId}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(order.createdAt!).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium" data-testid={`customer-name-${order.orderId}`}>
                            {(order.customerInfo as any)?.name || "N/A"}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {(order.customerInfo as any)?.email || "N/A"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">Cake</div>
                          <div className="text-sm text-muted-foreground">{order.skuId}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {order.personalization && Object.keys(order.personalization).map((key) => (
                              <Badge key={key} variant="outline" className="text-xs">
                                {key}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium" data-testid={`order-total-${order.orderId}`}>
                            ${order.finalPrice}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span 
                            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}
                            data-testid={`order-status-${order.orderId}`}
                          >
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewOrder(order)}
                              data-testid={`view-order-${order.orderId}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleExportPDF(order)}
                              data-testid={`export-pdf-${order.orderId}`}
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`edit-order-${order.orderId}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Order Statistics */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-total-orders">
                    {stats.totalOrders}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-green-600">↗ +12% from last month</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-revenue">
                    ${stats.revenue.toFixed(2)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-secondary" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-green-600">↗ +8% from last month</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-pending">
                    {stats.pending}
                  </p>
                </div>
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                  <Clock className="h-6 w-6 text-accent" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-yellow-600">2 urgent orders</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg. Order</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-avg-order">
                    ${stats.avgOrder.toFixed(2)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-green-600">↗ +15% from last month</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Detail Modal */}
        {selectedOrder && (
          <OrderDetailModal
            order={selectedOrder}
            isOpen={isDetailModalOpen}
            onClose={() => setIsDetailModalOpen(false)}
          />
        )}
      </main>
    </div>
  );
}
