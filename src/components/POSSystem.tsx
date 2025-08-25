
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus, Minus, ShoppingCart, Trash2, Receipt } from 'lucide-react';
import { useCurrencyFormatter } from '@/utils/format';
import { useAppContext } from '@/context/AppContext';
import { useNotifications } from '@/context/NotificationContext';

interface CartItem {
  id: string;
  name: string;
  category: string;
  sku: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unitPrice: number;
  supplier: string;
  location: string;
  lastUpdated: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Reorder';
  quantity: number;
}

export const POSSystem: React.FC = () => {
  const { inventory, setInventory } = useAppContext();
  const { addNotification } = useNotifications();
  const currency = useCurrencyFormatter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredInventory = inventory.filter(item => 
    item.currentStock > 0 && 
    (item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
     item.sku.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (categoryFilter === 'all' || item.category.toLowerCase().replace(' ', '') === categoryFilter)
  );

  const addToCart = (item: any) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      if (existingItem.quantity < item.currentStock) {
        setCart(cart.map(cartItem => 
          cartItem.id === item.id 
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        ));
      }
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    const item = inventory.find(i => i.id === itemId);
    if (item && quantity <= item.currentStock && quantity > 0) {
      setCart(cart.map(cartItem => 
        cartItem.id === itemId 
          ? { ...cartItem, quantity }
          : cartItem
      ));
    }
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
  };

  const calculateTax = () => {
    return calculateTotal() * 0.1; // 10% tax
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      addNotification({
        title: 'Empty Cart',
        message: 'Please add items to cart before checkout',
        type: 'warning'
      });
      return;
    }

    // Update inventory
    const updatedInventory = inventory.map(item => {
      const cartItem = cart.find(c => c.id === item.id);
      if (cartItem) {
        const newStock = item.currentStock - cartItem.quantity;
        let status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Reorder' = 'In Stock';
        if (newStock === 0) {
          status = 'Out of Stock';
        } else if (newStock <= item.minStock) {
          status = 'Low Stock';
        }
        return {
          ...item,
          currentStock: newStock,
          status
        };
      }
      return item;
    });

    setInventory(updatedInventory);
    
    // Show success notification
    addNotification({
      title: 'Sale Completed',
      message: `Sale completed successfully! Total: ${currency(calculateTotal() + calculateTax())}`,
      type: 'success'
    });
    
    // Clear cart
    setCart([]);
    setCustomerName('');
  };

  const clearCart = () => {
    setCart([]);
    setCustomerName('');
    addNotification({
      title: 'Cart Cleared',
      message: 'Shopping cart has been cleared',
      type: 'info'
    });
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
          <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-blue-600">Point of Sale System</h1>
            <p className="text-gray-600 dark:text-gray-400">Process sales and manage transactions</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Items</p>
              <p className="text-2xl font-bold text-blue-600">{cart.length}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Value</p>
              <p className="text-2xl font-bold text-green-600">{currency(calculateTotal() + calculateTax())}</p>
            </div>
          </div>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Product Selection */}
          <div className="lg:col-span-2">
            <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                <CardTitle className="flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5" />
                  <span>Product Selection</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="relative flex-1">
            <Input
                      placeholder="Search products by name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-2 border-blue-100 focus:border-blue-500"
            />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-2 border-2 border-blue-100 rounded-md focus:border-blue-500 bg-white dark:bg-slate-800"
                  >
                    <option value="all">All Categories</option>
                    <option value="lubricants">Lubricants</option>
                    <option value="brakesystem">Brake System</option>
                    <option value="filters">Filters</option>
                    <option value="ignition">Ignition</option>
                  </select>
          </div>

                {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
            {filteredInventory.map((item) => (
              <Card key={item.id} className="border-2 border-blue-100 hover:border-blue-300 transition-colors">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                            <h3 className="font-medium text-black dark:text-white">{item.name}</h3>
                      <p className="text-sm text-blue-600">{item.sku}</p>
                            <p className="text-xs text-gray-500">{item.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">{currency(item.unitPrice)}</p>
                      <p className="text-xs text-blue-600">{item.currentStock} in stock</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => addToCart(item)}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                    disabled={cart.find(c => c.id === item.id)?.quantity >= item.currentStock}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
              </CardContent>
            </Card>
        </div>

        {/* Right Panel - Cart */}
          <div className="lg:col-span-1">
            <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 sticky top-6">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ShoppingCart className="w-5 h-5" />
                    <span>Shopping Cart</span>
          </div>
                  {cart.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearCart}
                      className="text-white hover:bg-blue-700"
                    >
                      Clear
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
          <div className="mb-4">
            <Input
              placeholder="Customer name (optional)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="border-2 border-blue-100 focus:border-blue-500"
            />
          </div>

          <div className="space-y-3 max-h-[40vh] overflow-y-auto mb-6">
            {cart.map((item) => (
              <Card key={item.id} className="border border-blue-200">
                <CardContent className="p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                            <h4 className="font-medium text-sm text-black dark:text-white">{item.name}</h4>
                      <p className="text-xs text-blue-600">{currency(item.unitPrice)} each</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(item.id)}
                      className="text-blue-600 hover:bg-blue-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="h-6 w-6 p-0 border-blue-200 text-blue-600"
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                            <span className="text-sm font-medium text-black dark:text-white">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.currentStock}
                        className="h-6 w-6 p-0 border-blue-200 text-blue-600"
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <p className="font-bold text-sm text-blue-600">{currency(item.unitPrice * item.quantity)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-blue-200 pt-4">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                        <span className="text-black dark:text-white">Subtotal:</span>
                        <span className="text-black dark:text-white">{currency(calculateTotal())}</span>
                </div>
                <div className="flex justify-between text-sm">
                        <span className="text-black dark:text-white">Tax (10%):</span>
                        <span className="text-black dark:text-white">{currency(calculateTax())}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-blue-200 pt-2">
                        <span className="text-black dark:text-white">Total:</span>
                  <span className="text-blue-600">{currency(calculateTotal() + calculateTax())}</span>
                </div>
              </div>
              <Button
                onClick={handleCheckout}
                      className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
              >
                <Receipt className="w-4 h-4 mr-2" />
                Complete Sale
              </Button>
            </div>
          )}

          {cart.length === 0 && (
            <div className="text-center py-8">
              <ShoppingCart className="w-12 h-12 text-blue-300 mx-auto mb-4" />
              <p className="text-blue-600">Your cart is empty</p>
              <p className="text-sm text-blue-500">Add items to start a sale</p>
            </div>
          )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
