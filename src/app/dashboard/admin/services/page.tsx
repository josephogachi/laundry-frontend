'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface PricingRule {
  id: number;
  item_name: string;
  pricing_model: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  description: string;
  turnaround_hours: number;
  pricing_rules: PricingRule[]; // Notice the camelCase matching Laravel's 'with()' output
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [newService, setNewService] = useState({ name: '', description: '', turnaround_hours: 24 });
  const [newPricing, setNewPricing] = useState({ item_name: '', pricing_model: 'per_piece', price: '' });
  
  // Track which service we are currently adding pricing to
  const [activeServiceId, setActiveServiceId] = useState<number | null>(null);

  const fetchServices = async () => {
    try {
      const response = await api.get('/admin/services');
      setServices(response.data);
    } catch (err) {
      console.error('Failed to fetch services', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/services', newService);
      setNewService({ name: '', description: '', turnaround_hours: 24 });
      fetchServices(); // Refresh the list
    } catch (err) {
      console.error('Failed to create service', err);
      alert('Failed to create service. Check console for details.');
    }
  };

  const handleAddPricing = async (e: React.FormEvent, serviceId: number) => {
    e.preventDefault();
    try {
      await api.post(`/admin/services/${serviceId}/pricing`, newPricing);
      setNewPricing({ item_name: '', pricing_model: 'per_piece', price: '' });
      setActiveServiceId(null); // Close the pricing form
      fetchServices(); // Refresh the list to show new pricing
    } catch (err) {
      console.error('Failed to add pricing', err);
      alert('Failed to add pricing rule.');
    }
  };

  if (loading) return <div className="p-10 text-gray-500">Loading admin dashboard...</div>;

  return (
    <div className="max-w-6xl mx-auto py-10 px-6 grid grid-cols-1 md:grid-cols-3 gap-8 font-sans">
      
      {/* Left Column: Create New Service */}
      <div className="md:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-10">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Service</h2>
          <form onSubmit={handleCreateService} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Service Name</label>
              <input 
                type="text" 
                required
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" 
                value={newService.name}
                onChange={e => setNewService({...newService, name: e.target.value})}
                placeholder="e.g., Dry Cleaning"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
              <textarea 
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" 
                value={newService.description}
                onChange={e => setNewService({...newService, description: e.target.value})}
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Turnaround Time (Hours)</label>
              <input 
                type="number" 
                required
                min="1"
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" 
                value={newService.turnaround_hours}
                onChange={e => setNewService({...newService, turnaround_hours: parseInt(e.target.value)})}
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700">
              Create Service
            </button>
          </form>
        </div>
      </div>

      {/* Right Column: List Services & Add Pricing */}
      <div className="md:col-span-2 space-y-6">
        <h2 className="text-xl font-bold text-gray-900">Manage Services & Pricing</h2>
        
        {services.length === 0 ? (
          <p className="text-gray-500">No services added yet.</p>
        ) : (
          services.map(service => (
            <div key={service.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                  <p className="text-sm text-gray-500">Turnaround: {service.turnaround_hours}h | {service.description}</p>
                </div>
                <button 
                  onClick={() => setActiveServiceId(activeServiceId === service.id ? null : service.id)}
                  className="text-sm text-blue-600 font-medium hover:underline"
                >
                  {activeServiceId === service.id ? 'Cancel' : '+ Add Item Pricing'}
                </button>
              </div>

              {/* Add Pricing Form (Only shows if active) */}
              {activeServiceId === service.id && (
                <form onSubmit={(e) => handleAddPricing(e, service.id)} className="bg-blue-50 p-4 rounded-lg mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end border border-blue-100">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Item Name</label>
                    <input type="text" required className="w-full border border-gray-200 rounded p-2 text-sm outline-none" value={newPricing.item_name} onChange={e => setNewPricing({...newPricing, item_name: e.target.value})} placeholder="e.g., Shirt" />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Pricing Model</label>
                    <select className="w-full border border-gray-200 rounded p-2 text-sm outline-none bg-white" value={newPricing.pricing_model} onChange={e => setNewPricing({...newPricing, pricing_model: e.target.value})}>
                      <option value="per_piece">Per Piece</option>
                      <option value="per_kg">Per KG</option>
                      <option value="bulk">Bulk</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Price (KES)</label>
                    <input type="number" required min="0" step="0.01" className="w-full border border-gray-200 rounded p-2 text-sm outline-none" value={newPricing.price} onChange={e => setNewPricing({...newPricing, price: e.target.value})} placeholder="250.00" />
                  </div>
                  <div className="sm:col-span-1">
                    <button type="submit" className="w-full bg-blue-600 text-white font-medium py-2 rounded text-sm hover:bg-blue-700">Save Item</button>
                  </div>
                </form>
              )}

              {/* List existing pricing rules */}
              <div className="border-t border-gray-100 pt-4">
                {service.pricing_rules && service.pricing_rules.length > 0 ? (
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-500 uppercase bg-gray-50 rounded">
                      <tr>
                        <th className="px-3 py-2 rounded-l-lg">Item</th>
                        <th className="px-3 py-2">Model</th>
                        <th className="px-3 py-2 rounded-r-lg text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {service.pricing_rules.map(rule => (
                        <tr key={rule.id} className="border-b border-gray-50 last:border-0">
                          <td className="px-3 py-2 font-medium text-gray-900">{rule.item_name}</td>
                          <td className="px-3 py-2 text-gray-500">
                            <span className="bg-gray-100 px-2 py-1 rounded text-xs">{rule.pricing_model.replace('_', ' ')}</span>
                          </td>
                          <td className="px-3 py-2 text-right text-gray-900 font-medium">KES {rule.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-gray-400 italic">No pricing rules added yet.</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}