'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

// Define TypeScript interfaces for our API data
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
  pricing_rules: PricingRule[];
}

export default function HomePage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get('/services');
        setServices(response.data);
      } catch (error) {
        console.error("Failed to fetch services", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-black text-blue-600 tracking-tight">WashConnect</h1>
        <div className="space-x-6 flex items-center">
          <Link href="/login" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
            Log In
          </Link>
          <Link href="/register" className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm hover:shadow">
            Order Now
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-24 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Premium Laundry Services, <br /> Delivered.
          </h2>
          <p className="text-lg md:text-xl mb-10 text-blue-100 font-light">
            From everyday wash & fold to delicate dry cleaning. We handle your clothes with care so you can focus on what matters.
          </p>
          <Link href="/register" className="bg-white text-blue-600 px-8 py-3.5 rounded-full font-bold text-lg hover:bg-gray-100 transition shadow-lg inline-block">
            Schedule a Pickup
          </Link>
        </div>
      </section>

      {/* Services & Pricing Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Services & Pricing</h3>
          <p className="text-gray-500 text-lg">Transparent pricing for every laundry need</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <div key={service.id} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="text-2xl font-bold text-gray-900">{service.name}</h4>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full whitespace-nowrap">
                    {service.turnaround_hours}h Turnaround
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-6 min-h-[40px] leading-relaxed">
                  {service.description || 'Professional cleaning service tailored to your needs.'}
                </p>
                
                <div className="space-y-3 border-t border-gray-100 pt-6">
                  {service.pricing_rules && service.pricing_rules.length > 0 ? (
                    service.pricing_rules.map((rule) => (
                      <div key={rule.id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-700 font-medium">{rule.item_name}</span>
                        <div className="text-right">
                          <span className="font-bold text-gray-900">KES {parseFloat(rule.price).toFixed(2)}</span>
                          <span className="text-gray-400 font-normal text-xs ml-1">/ {rule.pricing_model.replace('_', ' ')}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-400 italic text-center py-2">Prices coming soon</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 text-center border-t border-gray-800">
        <p className="text-sm">&copy; {new Date().getFullYear()} WashConnect. All rights reserved.</p>
      </footer>
    </div>
  );
}