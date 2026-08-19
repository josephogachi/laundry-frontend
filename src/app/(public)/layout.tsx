import PublicLayoutWrapper from '@/components/PublicLayoutWrapper';
import CookieConsentBanner from '@/components/CookieConsentBanner';
import { Metadata } from 'next';

// This makes your storefront highly searchable on Google
export const metadata: Metadata = {
  title: 'Fresh Mark Dry Cleaners | Premium Laundry & Dry Cleaning',
  description: 'Schedule a pickup today and get your clothes back fresh, folded, and perfect within 48 hours. Professional cleaning with zero hassle.',
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicLayoutWrapper>
        {children}
      </PublicLayoutWrapper>
      
      {/* Global Cookie Banner - Renders once across all public pages */}
      <CookieConsentBanner />
    </>
  );
}