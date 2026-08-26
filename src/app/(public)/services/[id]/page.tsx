import ServiceClient from './ServiceClient';

// 🚨 NO 'use client' IN THIS FILE! 🚨

export async function generateStaticParams() {
  try {
    const res = await fetch('https://api.freshmarkdrycleaners.co.ke/api/services');
    
    if (!res.ok) {
      // Fallback to prevent build crash
      return [{ id: '1' }, { id: '2' }, { id: '3' }]; 
    }
    
    const services = await res.json();
    
    return services.map((service: any) => ({
      id: service.id.toString(),
    }));
  } catch (error) {
    console.error('Build-time generation error:', error);
    // Fallback array to ensure the build completes no matter what
    return [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }]; 
  }
}

export default async function ServiceDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <ServiceClient serviceId={resolvedParams.id} />;
}