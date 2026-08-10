import React from 'react';

export const metadata = {
  title: 'Privacy Policy | Freshmark Dry Cleaners',
  description: 'Learn how Freshmark Dry Cleaners handles your personal data and privacy.',
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm p-8 sm:p-12 border border-slate-100">
        <h1 className="text-3xl font-black text-[#1a1c4b] mb-2">Privacy Policy</h1>
        <p className="text-slate-500 mb-8 pb-8 border-b border-slate-100">Last updated: August 10, 2026</p>

        <div className="space-y-8 text-slate-600 leading-relaxed text-sm sm:text-base">
          
          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">1. Information We Collect</h2>
            <p>
              We collect information that you provide directly to us when setting up an account, scheduling a pickup, or contacting customer support. This may include your name, email address, phone number, delivery address, and payment information.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">2. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>To provide, maintain, and improve our dry cleaning and delivery services.</li>
              <li>To process transactions and send related information, including confirmations and receipts.</li>
              <li>To communicate with you about service updates, scheduling changes, and promotional offers.</li>
              <li>To comply with legal obligations.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">3. Data Security</h2>
            <p>
              We implement appropriate technical and organizational measures to protect your personal data against unauthorized or unlawful processing, accidental loss, destruction, or damage. All digital transactions are securely encrypted.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">4. Information Sharing</h2>
            <p>
              We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our website, conducting our business, or servicing you, so long as those parties agree to keep this information confidential.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#1a1c4b] mb-3">5. Your Rights</h2>
            <p>
              You have the right to access, update, or delete your personal information at any time by logging into your customer portal or contacting our support team directly.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}