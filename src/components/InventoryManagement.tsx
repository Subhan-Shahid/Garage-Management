import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Edit, Package, AlertTriangle, TrendingDown, TrendingUp, Archive, ShoppingCart, Trash2 } from 'lucide-react';
import { useCurrencyFormatter } from '@/utils/format';
import { InventoryForm } from './InventoryForm';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { useAppContext, InventoryItem } from '@/context/AppContext';

export const InventoryManagement: React.FC = () => {
  const { inventory, setInventory } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category.toLowerCase().replace(' ', '') === categoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status.toLowerCase().replace(' ', '') === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const currency = useCurrencyFormatter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock': return 'bg-white text-blue-600 border-blue-200';
      case 'Low Stock': return 'bg-blue-600 text-white';
      case 'Out of Stock': return 'bg-black text-white';
      case 'Reorder': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getStockIcon = (item: InventoryItem) => {
    if (item.currentStock === 0) return <AlertTriangle className="w-4 h-4 text-blue-600" />;
    if (item.currentStock <= item.minStock) return <TrendingDown className="w-4 h-4 text-blue-600" />;
    return <TrendingUp className="w-4 h-4 text-blue-600" />;
  };

  const handleAddItem = (itemData: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const newItem: InventoryItem = {
      ...itemData,
      id: `INV${String(inventory.length + 1).padStart(3, '0')}`,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    setInventory([...inventory, newItem]);
    setShowForm(false);
  };

  const handleEditItem = (itemData: InventoryItem) => {
    setInventory(inventory.map(i => i.id === itemData.id ? { ...itemData, lastUpdated: new Date().toISOString().split('T')[0] } : i));
    setEditingItem(null);
    setShowForm(false);
  };

  const handleDeleteItem = (id: string) => {
    setDeleteId(id);
  };
  const confirmDeleteItem = () => {
    if (deleteId) {
      setInventory(inventory.filter(i => i.id !== deleteId));
      setDeleteId(null);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="p-6 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">Total Items</CardTitle>
            </CardHeader>
            <CardContent className="bg-white dark:bg-slate-800">
              <div className="text-2xl font-bold text-blue-600">{inventory.length}</div>
              <div className="flex items-center text-xs text-blue-600 mt-1">
                <Package className="w-3 h-3 mr-1" />
                <span>Active SKUs</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">Low Stock Alerts</CardTitle>
            </CardHeader>
            <CardContent className="bg-white dark:bg-slate-800">
              <div className="text-2xl font-bold text-blue-600">
                {inventory.filter(item => item.status === 'Low Stock').length}
              </div>
              <div className="flex items-center text-xs text-blue-600 mt-1">
                <AlertTriangle className="w-3 h-3 mr-1" />
                <span>Need Reorder</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">Out of Stock</CardTitle>
            </CardHeader>
            <CardContent className="bg-white dark:bg-slate-800">
              <div className="text-2xl font-bold text-blue-600">
                {inventory.filter(item => item.status === 'Out of Stock').length}
              </div>
              <div className="flex items-center text-xs text-blue-600 mt-1">
                <TrendingDown className="w-3 h-3 mr-1" />
                <span>Urgent</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">Total Value</CardTitle>
            </CardHeader>
            <CardContent className="bg-white dark:bg-slate-800">
              <div className="text-2xl font-bold text-blue-600">
                ${inventory.reduce((total, item) => total + (item.currentStock * item.unitPrice), 0).toLocaleString()}
              </div>
              <div className="flex items-center text-xs text-blue-600 mt-1">
                <Archive className="w-3 h-3 mr-1" />
                <span>Inventory Value</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
              <Input
                placeholder="Search inventory..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40 border-2 border-blue-100 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                <SelectValue placeholder="Category" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800 border-2 border-blue-100 text-black dark:text-slate-200">
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="lubricants">Lubricants</SelectItem>
                <SelectItem value="brakesystem">Brake System</SelectItem>
                <SelectItem value="filters">Filters</SelectItem>
                <SelectItem value="ignition">Ignition</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 border-2 border-blue-100 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                <SelectValue placeholder="Status" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800 border-2 border-blue-100 text-black dark:text-slate-200">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="instock">In Stock</SelectItem>
                <SelectItem value="lowstock">Low Stock</SelectItem>
                <SelectItem value="outofstock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex space-x-2">
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        </div>

        {/* Inventory Table */}
        <Card className="bg-white border-2 border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
            <CardTitle className="flex items-center space-x-2">
              <Archive className="w-5 h-5" />
              <span>Inventory Items</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 bg-white dark:bg-slate-800">
            <div className="space-y-4">
              {filteredInventory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-blue-50 dark:bg-slate-800 rounded-lg hover:bg-blue-100 dark:hover:bg-slate-700 transition-colors">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="flex items-center space-x-2">
                      {getStockIcon(item)}
                      <div>
                        <p className="font-medium text-black">{item.name}</p>
                        <p className="text-sm text-blue-600">{item.sku} • {item.category}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-8">
                    <div className="text-center">
                      <p className="text-sm font-medium text-black">{item.currentStock}</p>
                      <p className="text-xs text-blue-600">Stock</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-black">{currency(item.unitPrice)}</p>
                      <p className="text-xs text-blue-600">Unit Price</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-black">{item.location}</p>
                      <p className="text-xs text-blue-600">Location</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => { setEditingItem(item); setShowForm(true); }}>
                      <Edit className="w-4 h-4 text-blue-600" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteItem(item.id)}>
                          <Trash2 className="w-4 h-4 text-blue-600" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Inventory Item?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete <span className="font-semibold">{item.name}</span>? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => setInventory(inventory.filter(i => i.id !== item.id))} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Inventory Form Modal */}
        {showForm && (
          <InventoryForm
            item={editingItem}
            onSave={editingItem ? handleEditItem : handleAddItem}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        )}



        <AlertDialog open={!!deleteId} onOpenChange={open => { if (!open) setDeleteId(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Inventory Item?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this inventory item? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDeleteItem} className="bg-red-600 hover:bg-red-700 text-white">Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};
