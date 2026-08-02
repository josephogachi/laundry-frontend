'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Barcode from 'react-barcode';

interface PricingRule {
  id: number;
  item_name: string;
  pricing_model: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  pricing_rules: PricingRule[];
}

interface CartItem {
  unique_id: string;
  rule_id: number;
  service_name: string;
  item_name: string;
  price: number;
  quantity: number;
}

export default function POSPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Customer Data
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerData, setCustomerData] = useState<any>(null);
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  
  // Order Settings
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mpesa' | 'card'>('mpesa');
  const [useLoyaltyBalance, setUseLoyaltyBalance] = useState(false);
  const [friendReferralCode, setFriendReferralCode] = useState('');
  const [collectionTime, setCollectionTime] = useState<string>('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<any | null>(null);

  const getDefaultCollectionTime = () => {
    const date = new Date();
    date.setHours(date.getHours() + 48);
    return date.toISOString().slice(0, 16);
  };

  useEffect(() => {
    setCollectionTime(getDefaultCollectionTime());
    const fetchServices = async () => {
      try {
        const response = await api.get('/admin/services');
        setServices(response.data);
      } catch (err) {
        console.error('Failed to load services');
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const handlePhoneSearch = async (phone: string) => {
    setCustomerPhone(phone);
    if (phone.length >= 10) {
      setSearchingCustomer(true);
      try {
        const res = await api.get(`/staff/customers/lookup?phone=${phone}`);
        if (res.data.exists) {
          setCustomerData(res.data);
          setCustomerName(res.data.name);
        } else {
          setCustomerData(null);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setSearchingCustomer(false);
      }
    } else {
      setCustomerData(null);
    }
  };

  const addToCart = (service: ServiceType, rule: PricingRule) => {
    const existingItemIndex = cart.findIndex(item => item.rule_id === rule.id);
    if (existingItemIndex >= 0) {
      const updatedCart = [...cart];
      updatedCart[existingItemIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, {
        unique_id: Math.random().toString(36).substring(2, 11),
        rule_id: rule.id,
        service_name: service.name,
        item_name: rule.item_name,
        price: parseFloat(rule.price),
        quantity: 1
      }]);
    }
  };

  const removeFromCart = (unique_id: string) => {
    setCart(cart.filter(item => item.unique_id !== unique_id));
  };

  const subtotalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const activeDiscount = (useLoyaltyBalance && customerData) 
    ? Math.min(subtotalAmount, Number(customerData.loyalty_balance)) 
    : 0;
    
  const totalAmount = Math.max(0, subtotalAmount - activeDiscount);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return alert('Cart is empty!');
    
    setSubmitting(true);
    try {
      const response = await api.post('/staff/pos/orders', {
        customer_name: customerName,
        customer_phone: customerPhone,
        payment_method: paymentMethod,
        use_loyalty_balance: useLoyaltyBalance,
        friend_referral_code: friendReferralCode,
        collection_time: collectionTime,
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id,
          quantity: item.quantity,
          price: item.price
        })),
      });
      
      setReceiptOrder(response.data.order);
      // Clear the form for the next order
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerData(null);
      setUseLoyaltyBalance(false);
      setFriendReferralCode('');
      setCollectionTime(getDefaultCollectionTime());
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.message || 'Failed'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-10 text-slate-500 animate-pulse">{'Loading POS interface...'}</div>;
  }

  return (
    <>
      <div className="w-full flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)] print:hidden">
        
        {/* Left Side: Services & Items */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Service Menu</h2>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-8">
            {services.map(service => (
              <div key={service.id}>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">{service.name}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {service.pricing_rules?.map(rule => (
                    <button key={rule.id} onClick={() => addToCart(service, rule)} className="p-3 text-left bg-white dark:bg-slate-900 border border-slate-200 rounded-lg hover:border-indigo-500 hover:ring-1 hover:ring-indigo-500 transition-all active:scale-95 group">
                      <p className="text-sm font-semibold truncate group-hover:text-indigo-600">{rule.item_name}</p>
                      <p className="text-xs text-slate-500 mt-1">KES {parseFloat(rule.price).toLocaleString()}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Cart & Checkout Form */}
        <div className="w-full lg:w-96 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold">Current Ticket</h2>
            <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">{cart.length} items</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center text-slate-400 mt-10 text-sm">Select items to build an order.</div>
            ) : (
              cart.map(item => (
                <div key={item.unique_id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div>
                    <p className="text-sm font-bold">{item.item_name} <span className="text-indigo-600">x{item.quantity}</span></p>
                    <p className="text-xs text-slate-500">{item.service_name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-bold">{(item.price * item.quantity).toLocaleString()}</p>
                    <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-500">✕</button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50 overflow-y-auto max-h-[50vh]">
            <form onSubmit={handleSubmitOrder} className="space-y-4">
              
              <div className="space-y-3 mb-4 border-b border-slate-200 pb-4">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span>KES {subtotalAmount.toLocaleString()}</span>
                </div>

                {customerData && Number(customerData.loyalty_balance) > 0 && (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2 rounded-lg">
                    <label className="flex items-center gap-2 text-sm font-bold text-emerald-700 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={useLoyaltyBalance} 
                        onChange={(e) => setUseLoyaltyBalance(e.target.checked)} 
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      Apply Loyalty Balance (KES {Number(customerData.loyalty_balance).toLocaleString()})
                    </label>
                    {useLoyaltyBalance && <span className="text-sm font-bold text-emerald-600">-KES {activeDiscount.toLocaleString()}</span>}
                  </div>
                )}

                <div className="flex justify-between items-end pt-2">
                  <span className="text-sm font-bold uppercase text-slate-900">Total</span>
                  <span className="text-2xl font-black text-indigo-600">KES {totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-3 border-b border-slate-200 pb-4">
                <div className="relative">
                  <input 
                    type="tel" 
                    required 
                    placeholder="Phone Number (Lookup)" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 font-bold" 
                    value={customerPhone} 
                    onChange={e => handlePhoneSearch(e.target.value)} 
                  />
                  {searchingCustomer && <span className="absolute right-3 top-3 text-xs text-indigo-500">Searching...</span>}
                </div>
                
                <input type="text" required placeholder="Customer Name" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                
                {customerPhone.length >= 10 && !customerData && (
                  <input 
                    type="text" 
                    placeholder="Friend's Referral Code (Optional)" 
                    className="w-full border border-dashed border-emerald-400 bg-emerald-50 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500" 
                    value={friendReferralCode} 
                    onChange={e => setFriendReferralCode(e.target.value.toUpperCase())} 
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {['mpesa', 'cash', 'card'].map(method => (
                    <button 
                      key={method} 
                      type="button"
                      onClick={() => setPaymentMethod(method as any)}
                      className={`py-2 text-sm font-bold rounded-lg border transition-colors ${paymentMethod === method ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                    >
                      {method === 'mpesa' ? 'M-Pesa' : method.charAt(0).toUpperCase() + method.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Expected Collection Time</label>
                <input type="datetime-local" required className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" value={collectionTime} onChange={e => setCollectionTime(e.target.value)} />
              </div>
              
              <button type="submit" disabled={submitting || cart.length === 0} className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-lg hover:bg-black transition-colors disabled:opacity-50">
                {submitting ? 'Processing...' : `Checkout KES ${totalAmount.toLocaleString()}`}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* RECEIPT MODAL */}
      {receiptOrder && (
        <>
          {/* 
            This style block forces the printer into POS Thermal mode (58mm). 
            It hides the admin sidebar, header, and removes browser URL margins.
          */}
          <style type="text/css" media="print">{`
            @page { 
              size: 58mm auto; 
              margin: 0; 
            }
            body { 
              margin: 0; 
              padding: 0; 
            }
            body * { 
              visibility: hidden; 
            }
            #pos-receipt, #pos-receipt * { 
              visibility: visible; 
            }
            #pos-receipt { 
              position: absolute; 
              left: 0; 
              top: 0; 
              width: 58mm; 
              padding: 4mm;
              margin: 0;
            }
            .hide-on-print { 
              display: none !important; 
            }
          `}</style>

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm hide-on-print">
            <div className="bg-white shadow-xl overflow-hidden text-black w-80">
              
              {/* This is the actual printable area */}
              <div id="pos-receipt" className="p-6">
                <div className="text-center border-b border-dashed border-gray-400 pb-3 mb-3">
                  <h2 className="text-xl font-black uppercase">Decale Laundry</h2>
                  <p className="text-[11px] mt-1 font-semibold">Order: {receiptOrder.order_number}</p>
                  <p className="text-[11px]">{new Date(receiptOrder.created_at).toLocaleString()}</p>
                </div>

                <div className="mb-3 text-[12px] border-b border-dashed border-gray-400 pb-3">
                  <p><span className="font-bold">Customer:</span> {receiptOrder.customer?.name}</p>
                  <p><span className="font-bold">Phone:</span> {receiptOrder.customer?.phone}</p>
                  {receiptOrder.customer?.referral_code && (
                    <p className="mt-1 p-1 bg-gray-100 text-center font-bold">Referral Code: {receiptOrder.customer.referral_code}</p>
                  )}
                </div>

                <div className="border-b border-solid border-black pb-2 mb-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                    <span>Item</span>
                    <span>Amt</span>
                  </div>
                  {receiptOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-start text-[12px] mb-1 leading-tight">
                      <div className="pr-2">
                        <p className="font-bold">{item.pricing_rule?.item_name || 'Service Item'}</p>
                        <p className="text-[9px]">x{item.quantity} @ {Number(item.unit_price).toLocaleString()}</p>
                      </div>
                      <p className="font-bold">{Number(item.subtotal).toLocaleString()}</p>
                    </div>
                  ))}
                </div>

                <div className="border-b border-dashed border-gray-400 pb-3 mb-3 text-[12px]">
                  <div className="flex justify-between mb-1">
                    <span>Subtotal:</span>
                    <span>{(Number(receiptOrder.total_amount) + Number(receiptOrder.discount)).toLocaleString()}</span>
                  </div>
                  {Number(receiptOrder.discount) > 0 && (
                    <div className="flex justify-between mb-1 text-gray-600">
                      <span>Loyalty Applied:</span>
                      <span>-{Number(receiptOrder.discount).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-end mt-2">
                    <span className="font-bold uppercase">Total:</span>
                    <span className="text-lg font-black">KES {Number(receiptOrder.total_amount).toLocaleString()}</span>
                  </div>
                </div>

                <div className="text-center bg-gray-100 border border-black p-2 mb-4 rounded-md">
                  <p className="text-[10px] font-bold uppercase mb-1">Please Collect On:</p>
                  <p className="text-[13px] font-black">
                    {new Date(receiptOrder.collection_time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <p className="text-[9px] font-bold uppercase mb-1">Scan at Pickup</p>
                  <div className="scale-75 origin-top">
                    <Barcode value={receiptOrder.tracking_barcode || '123456789'} width={2} height={40} fontSize={14} margin={0} displayValue={true} />
                  </div>
                </div>
              </div>

              {/* Action Buttons (Hidden on print) */}
              <div className="p-4 bg-slate-50 flex gap-2 hide-on-print">
                <button type="button" onClick={() => setReceiptOrder(null)} className="flex-1 py-2 rounded font-bold text-slate-600 bg-white border border-slate-200">Close</button>
                <button type="button" onClick={() => window.print()} className="flex-1 py-2 rounded font-bold text-white bg-indigo-600">Print</button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}