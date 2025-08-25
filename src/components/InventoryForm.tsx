
import React, { useState, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, Package } from 'lucide-react';

interface InventoryItem {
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
}

interface InventoryFormProps {
  item?: InventoryItem | null;
  onSave: (item: any) => void;
  onCancel: () => void;
}

export const InventoryForm: React.FC<InventoryFormProps> = ({ item, onSave, onCancel }) => {
  const { categories, addCategory } = useAppContext();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    sku: '',
    currentStock: 0,
    minStock: 0,
    maxStock: 0,
    unitPrice: 0,
    supplier: '',
    location: '',
    status: 'In Stock' as 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Reorder'
  });

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        category: item.category,
        sku: item.sku,
        currentStock: item.currentStock,
        minStock: item.minStock,
        maxStock: item.maxStock,
        unitPrice: item.unitPrice,
        supplier: item.supplier,
        location: item.location,
        status: item.status
      });
    }
  }, [item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Auto-calculate status based on stock levels
    let status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Reorder' = 'In Stock';
    if (formData.currentStock === 0) {
      status = 'Out of Stock';
    } else if (formData.currentStock <= formData.minStock) {
      status = 'Low Stock';
    }
    
    if (item) {
      onSave({ ...item, ...formData, status });
    } else {
      onSave({ ...formData, status });
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handle category selection, with support for adding new category
  const handleCategoryChange = (value: string) => {
    if (value === '__add__') {
      const newCat = prompt('Enter new category');
      if (newCat && newCat.trim()) {
        addCategory(newCat.trim());
        handleChange('category', newCat.trim());
      }
    } else {
      handleChange('category', value);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Package className="w-5 h-5" />
              <span>{item ? 'Edit Inventory Item' : 'Add New Item'}</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel} className="text-white hover:bg-blue-700">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black mb-1">Item Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Item Name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Category</label>
                <Select value={formData.category} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100">
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                    <SelectItem value="__add__" className="text-blue-600">Add Category...</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">SKU</label>
                <Input
                  value={formData.sku}
                  onChange={(e) => handleChange('sku', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Current Stock</label>
                <Input
                  type="number"
                  value={formData.currentStock}
                  onChange={(e) => handleChange('currentStock', parseInt(e.target.value) || 0)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Minimum Stock</label>
                <Input
                  type="number"
                  value={formData.minStock}
                  onChange={(e) => handleChange('minStock', parseInt(e.target.value) || 0)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Maximum Stock</label>
                <Input
                  type="number"
                  value={formData.maxStock}
                  onChange={(e) => handleChange('maxStock', parseInt(e.target.value) || 0)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Unit Price ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.unitPrice}
                  onChange={(e) => handleChange('unitPrice', parseFloat(e.target.value) || 0)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Supplier</label>
                <Input
                  value={formData.supplier}
                  onChange={(e) => handleChange('supplier', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black mb-1">Location</label>
                <Input
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                {item ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
