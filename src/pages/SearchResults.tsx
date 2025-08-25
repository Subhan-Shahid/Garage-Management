import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

interface Customer {
  id: string; name: string; email: string; phone: string;
}
interface Vehicle {
  id: string; licensePlate: string; make: string; model: string; year: number; customerName: string;
}
interface JobCard {
  id: string; customerName: string; vehicle: string; service: string; status: string;
}
interface InventoryItem { id: string; name: string; sku: string; status: string; }

const getData = <T,>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T[] : [];
  } catch {
    return [];
  }
};

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

export const SearchResults: React.FC = () => {
  const q = useQuery().get('q')?.toLowerCase() ?? '';
  const navigate = useNavigate();

  const customers = getData<Customer>('customers').filter(c =>
    c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q)
  );
  const vehicles = getData<Vehicle>('vehicles').filter(v =>
    v.licensePlate.toLowerCase().includes(q) || v.make.toLowerCase().includes(q) || v.model.toLowerCase().includes(q) || v.customerName.toLowerCase().includes(q)
  );
  const jobCards = getData<JobCard>('jobCards').filter(j =>
    j.id.toLowerCase().includes(q) || j.customerName.toLowerCase().includes(q) || j.vehicle.toLowerCase().includes(q) || j.service.toLowerCase().includes(q)
  );
  const inventory = getData<InventoryItem>('inventory').filter(i =>
    i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)
  );

  const hasResults = customers.length + vehicles.length + jobCards.length + inventory.length > 0;

  const ResultSection = <T,>({ title, items, render, section }: { title: string; items: T[]; render: (item: T) => React.ReactNode; section: string }) =>
    items.length ? (
      <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900">
        <CardHeader>
          <CardTitle className="text-blue-600 dark:text-blue-400 text-lg cursor-pointer" onClick={() => navigate(`/${section}`)}>
            {title} ({items.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.slice(0, 5).map(render)}
          {items.length > 5 && <p className="text-sm text-slate-500">…and {items.length - 5} more</p>}
        </CardContent>
      </Card>
    ) : null;

  return (
    <div className="p-6 space-y-6 min-h-screen bg-white dark:bg-slate-900">
      <div className="flex items-center space-x-3">
        <Search className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold">Search results for "{q}"</h2>
      </div>

      {hasResults ? (
        <div className="space-y-6">
          <ResultSection
            title="Customers"
            items={customers}
            section="customers"
            render={(c: Customer) => <p key={c.id} className="text-sm">{c.name} – {c.email}</p>}
          />
          <ResultSection
            title="Vehicles"
            items={vehicles}
            section="vehicles"
            render={(v: Vehicle) => <p key={v.id} className="text-sm">{v.licensePlate} – {v.make} {v.model}</p>}
          />
          <ResultSection
            title="Job Cards"
            items={jobCards}
            section="jobs"
            render={(j: JobCard) => <p key={j.id} className="text-sm">{j.id} – {j.service}</p>}
          />
          <ResultSection
            title="Inventory"
            items={inventory}
            section="inventory"
            render={(i: InventoryItem) => <p key={i.id} className="text-sm">{i.name} ({i.sku})</p>}
          />
        </div>
      ) : (
        <div className="text-center py-20 text-slate-600">
          No results found.
        </div>
      )}

      <Button variant="outline" className="mt-8" onClick={() => navigate(-1)}>
        Back
      </Button>
    </div>
  );
};

export default SearchResults;
