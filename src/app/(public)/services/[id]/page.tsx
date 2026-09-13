import ServiceClient from './ServiceClient';

export async function generateStaticParams() {
  try {
    const res = await fetch('https://api.freshmarkdrycleaners.co.ke/api/services');
    
    if (!res.ok) {
      return [{ id: '1' }, { id: '2' }, { id: '3' }]; 
    }
    
    const services = await res.json();
    
    return services.map((service: any) => ({
      id: service.id.toString(),
    }));
  } catch (error) {
    console.error('Build-time generation error:', error);
    return [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }]; 
  }
}

export default async function ServiceDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <ServiceClient serviceId={resolvedParams.id} />;
}