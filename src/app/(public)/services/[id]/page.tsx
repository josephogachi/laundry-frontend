import ServiceClient from './ServiceClient';

// 🚨 NO 'use client' IN THIS FILE! 🚨

// This forces Next.js to fetch dynamically on every request, 
// completely fixing the 404 error for newly added services.
export const dynamic = 'force-dynamic';

export default async function ServiceDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <ServiceClient serviceId={resolvedParams.id} />;
}