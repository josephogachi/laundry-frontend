import React from 'react';

export const metadata = {
  title: 'Terms & Conditions | Freshmark Dry Cleaners',
  description: 'Read our terms and conditions regarding laundry, dry cleaning, and delivery services.',
};

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm p-8 sm:p-12 border border-slate-100">
        <h1 className="text-3xl font-black text-[#1a1c4b] mb-2">Terms & Conditions</h1>
        <p className="text-slate-500 mb-8 pb-8 border-b border-slate-100">Last updated: August 10, 2026</p>

        <div className="space-y-8 text-slate-600 leading-relaxed text-sm sm:text-base">
          
          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">1. Agreement to Terms</h2>
            <p>
              By accessing or using the services provided by Freshmark Dry Cleaners in Nairobi, Kenya, you agree to be bound by these Terms & Conditions. If you disagree with any part of the terms, you may not access our services.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">2. Service Scope and Quality</h2>
            <p>
              We exercise the utmost care in processing articles entrusted to us and use processes which, in our opinion, are best suited to the nature and condition of each individual article. However, we cannot assume responsibility for inherent weaknesses or defects in materials that are not visibly apparent prior to processing.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">3. Lost or Damaged Items</h2>
            <p>
              In the unlikely event that a garment is lost or damaged by Freshmark Dry Cleaners, liability will be limited to 10 times our charge for processing the garment in question, regardless of the brand or original condition of the item. Any claims for missing or damaged items must be reported within 48 hours of delivery/pickup.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">4. Personal Items Found in Garments</h2>
            <p>
              Please empty all pockets prior to handing your garments to us. We are not responsible for damage to your garments caused by items left in pockets (e.g., pens, lipstick). We are also not responsible for the loss of any personal items left in pockets.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">5. Pick-up and Delivery</h2>
            <p>
              We strive to adhere to our scheduled delivery windows. However, external factors such as traffic, weather conditions, or vehicle breakdowns may occasionally cause delays. We do not assume liability for delays beyond our control.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}