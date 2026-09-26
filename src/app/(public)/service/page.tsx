// app/service/page.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import ServiceClient from './ServiceClient';

function ServiceDetailsLoader() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F5F7]">
        <p className="text-slate-500 font-medium">No service specified.</p>
      </div>
    );
  }

  return <ServiceClient serviceId={id} />;
}

export default function ServicePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F4F5F7]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-[#f97316] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-semibold text-xs uppercase tracking-widest">Loading...</p>
        </div>
      </div>
    }>
      <ServiceDetailsLoader />
    </Suspense>
  );
}