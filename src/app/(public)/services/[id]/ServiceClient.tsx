import ServiceClient from './ServiceClient';

// 1. This tells Next.js exactly which static files to generate at build time!
export async function generateStaticParams() {
  try {
    // Note: We use native fetch here because Next.js build process requires absolute URLs
    const res = await fetch('https://api.freshmarkdrycleaners.co.ke/api/services');
    
    if (!res.ok) {
      throw new Error('Failed to fetch services for static generation');
    }
    
    const services = await res.json();
    
    // We return an array of objects, mapping the database ID to the URL path param
    return services.map((service: any) => ({
      id: service.id.toString(),
    }));
  } catch (error) {
    console.error('Build-time generation error:', error);
    // If the API is offline during build, return an empty array to prevent failure
    return []; 
  }
}

// 2. This Server Component receives the dynamic ID and passes it to your UI!
export default function ServiceDetailsPage({ params }: { params: { id: string } }) {
  // ServiceClient expects a `params` prop with an `{ id: string }` shape
  return <ServiceClient params={params} />;
}