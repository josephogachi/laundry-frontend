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
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup'); // ADDED: Delivery Method State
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
  
  // Calculate discount dynamically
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
        delivery_method: deliveryMethod, // FIXED: Now sending delivery method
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
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerData(null);
      setUseLoyaltyBalance(false);
      setFriendReferralCode('');
      setDeliveryMethod('pickup');
      setCollectionTime(getDefaultCollectionTime());
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.message || 'Failed to place order'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-10 text-slate-500 font-bold flex items-center gap-3"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>Loading POS interface...</div>;
  }

  return (
    <>
      <div className="w-full flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)] print:hidden font-sans">
        
        {/* LEFT PANEL: SERVICE MENU */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Service Menu</h2>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-8">
            {services.map(service => (
              <div key={service.id}>
                <h3 className="text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">{service.name}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {service.pricing_rules?.map(rule => (
                    <button key={rule.id} onClick={() => addToCart(service, rule)} className="p-3 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-500 dark:hover:border-indigo-400 hover:ring-1 hover:ring-indigo-500 transition-all active:scale-95 group">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{rule.item_name}</p>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">KES {parseFloat(rule.price).toLocaleString()}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL: CART & CHECKOUT */}
        <div className="w-full lg:w-96 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Current Ticket</h2>
            <span className="text-xs font-black bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 px-2.5 py-1 rounded-md">{cart.length} items</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center text-slate-400 dark:text-slate-500 mt-10 text-sm font-medium">Select items to build an order.</div>
            ) : (
              cart.map(item => (
                <div key={item.unique_id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{item.item_name} <span className="text-indigo-600 dark:text-indigo-400">x{item.quantity}</span></p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.service_name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-black text-slate-900 dark:text-white">{(item.price * item.quantity).toLocaleString()}</p>
                    <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 overflow-y-auto max-h-[55vh]">
            <form onSubmit={handleSubmitOrder} className="space-y-4">
              
              {/* Financial Summary */}
              <div className="space-y-3 mb-4 border-b border-slate-200 dark:border-slate-700 pb-4">
                <div className="flex justify-between text-sm font-bold text-slate-500 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span>KES {subtotalAmount.toLocaleString()}</span>
                </div>

                {/* Loyalty Discount Toggle UI */}
                {customerData && Number(customerData.loyalty_balance) > 0 && (
                  <div className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${useLoyaltyBalance ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20' : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700'}`}>
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={useLoyaltyBalance} 
                        onChange={(e) => setUseLoyaltyBalance(e.target.checked)} 
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 bg-white border-slate-300 dark:border-slate-600 dark:bg-slate-800"
                      />
                      Apply Loyalty Points
                      <span className="block text-[10px] text-slate-400 uppercase tracking-wider">Bal: {Number(customerData.loyalty_balance).toLocaleString()}</span>
                    </label>
                    {useLoyaltyBalance && <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">-KES {activeDiscount.toLocaleString()}</span>}
                  </div>
                )}

                <div className="flex justify-between items-end pt-2">
                  <span className="text-sm font-black uppercase text-slate-900 dark:text-white tracking-wider">Total Due</span>
                  <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">KES {totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Customer Details */}
              <div className="space-y-3 border-b border-slate-200 dark:border-slate-700 pb-4">
                <div className="relative">
                  <input 
                    type="tel" 
                    required 
                    placeholder="Customer Phone (Lookup)" 
                    className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 font-bold outline-none transition-all" 
                    value={customerPhone} 
                    onChange={e => handlePhoneSearch(e.target.value)} 
                  />
                  {searchingCustomer && <span className="absolute right-3 top-3 text-xs font-bold text-indigo-500 flex items-center gap-2"><div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></span>}
                </div>
                
                <input 
                  type="text" 
                  required 
                  placeholder="Customer Name" 
                  className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 font-bold outline-none transition-all" 
                  value={customerName} 
                  onChange={e => setCustomerName(e.target.value)} 
                />
                
                {customerPhone.length >= 10 && !customerData && (
                  <input 
                    type="text" 
                    placeholder="Friend's Referral Code (Optional)" 
                    className="w-full border-2 border-dashed border-emerald-300 dark:border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/5 dark:text-emerald-400 rounded-lg p-3 text-sm focus:ring-2 focus:ring-emerald-500 font-bold outline-none placeholder:text-emerald-600/50" 
                    value={friendReferralCode} 
                    onChange={e => setFriendReferralCode(e.target.value.toUpperCase())} 
                  />
                )}
              </div>

              {/* Order Settings (Delivery & Payment) */}
              <div className="space-y-4">
                
                {/* ADDED: Delivery Method Toggle */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Order Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['pickup', 'delivery'].map(method => (
                      <button 
                        key={method} 
                        type="button"
                        onClick={() => setDeliveryMethod(method as any)}
                        className={`py-2 text-sm font-bold rounded-lg border transition-all ${deliveryMethod === method ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                      >
                        {method === 'pickup' ? 'Store Pickup' : 'Delivery'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['mpesa', 'cash', 'card'].map(method => (
                      <button 
                        key={method} 
                        type="button"
                        onClick={() => setPaymentMethod(method as any)}
                        className={`py-2 text-sm font-bold rounded-lg border transition-all ${paymentMethod === method ? 'bg-slate-800 dark:bg-slate-700 text-white border-slate-800 dark:border-slate-600 shadow-md' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                      >
                        {method === 'mpesa' ? 'M-Pesa' : method.charAt(0).toUpperCase() + method.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    {deliveryMethod === 'pickup' ? 'Expected Collection Time' : 'Expected Delivery Time'}
                  </label>
                  <input 
                    type="datetime-local" 
                    required 
                    className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 font-bold outline-none" 
                    value={collectionTime} 
                    onChange={e => setCollectionTime(e.target.value)} 
                  />
                </div>
              </div>
              
              <button type="submit" disabled={submitting || cart.length === 0} className="w-full mt-4 bg-[#1a1c4b] dark:bg-indigo-600 text-white font-black tracking-wide py-4 rounded-xl hover:bg-black dark:hover:bg-indigo-500 transition-all disabled:opacity-50 shadow-lg">
                {submitting ? 'PROCESSING...' : `CHECKOUT KES ${totalAmount.toLocaleString()}`}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* RECEIPT MODAL */}
      {receiptOrder && (
        <>
          <style type="text/css" media="print">{`
            @page { 
              size: 58mm auto; 
              margin: 0mm; 
            }
          `}</style>

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm print:static print:bg-transparent print:p-0 print:block">
            <div className="bg-white shadow-2xl rounded-2xl overflow-hidden text-black w-80 print:shadow-none print:w-[58mm] print:m-0 print:p-0 print:rounded-none font-mono">
              
              <div className="p-6 print:p-2">
                <div className="text-center border-b border-dashed border-gray-400 pb-4 mb-4">
                  <h2 className="text-xl print:text-lg font-black uppercase tracking-widest">FRESHMARK</h2>
                  <p className="text-[10px] print:text-[9px] mt-1 font-bold uppercase tracking-widest text-gray-500">Dry Cleaners & Laundry</p>
                  <p className="text-[12px] print:text-[10px] mt-3 font-bold">Order: {receiptOrder.order_number}</p>
                  <p className="text-[10px] print:text-[9px] text-gray-500">{new Date(receiptOrder.created_at).toLocaleString()}</p>
                </div>

                <div className="mb-4 text-[12px] print:text-[10px] border-b border-dashed border-gray-400 pb-4">
                  <p><span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Customer:</span> {receiptOrder.customer?.name}</p>
                  <p><span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Phone:</span> {receiptOrder.customer?.phone}</p>
                  <p className="mt-1"><span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Method:</span> <span className="font-black uppercase">{receiptOrder.delivery_method}</span></p>
                  {receiptOrder.customer?.referral_code && (
                    <p className="mt-2 p-1.5 bg-gray-100 text-center font-bold text-[10px] uppercase">Ref Code: {receiptOrder.customer.referral_code}</p>
                  )}
                </div>

                <div className="border-b border-solid border-black pb-3 mb-3">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-wider text-gray-500 mb-2">
                    <span>Item</span>
                    <span>Amt</span>
                  </div>
                  {receiptOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-start text-[12px] print:text-[10px] mb-2 leading-tight">
                      <div className="pr-2">
                        <p className="font-bold">{item.pricing_rule?.item_name || 'Service Item'}</p>
                        <p className="text-[10px] text-gray-500">x{item.quantity} @ {Number(item.unit_price).toLocaleString()}</p>
                      </div>
                      <p className="font-bold">{Number(item.subtotal).toLocaleString()}</p>
                    </div>
                  ))}
                </div>

                <div className="border-b border-dashed border-gray-400 pb-4 mb-4 text-[12px] print:text-[10px]">
                  <div className="flex justify-between mb-1.5">
                    <span className="font-bold text-gray-500 uppercase">Subtotal:</span>
                    <span className="font-bold">{(Number(receiptOrder.total_amount) + Number(receiptOrder.discount)).toLocaleString()}</span>
                  </div>
                  {Number(receiptOrder.discount) > 0 && (
                    <div className="flex justify-between mb-1.5">
                      <span className="font-bold text-gray-500 uppercase">Loyalty Discount:</span>
                      <span className="font-bold">- {Number(receiptOrder.discount).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-end mt-3">
                    <span className="font-black uppercase tracking-widest">Total:</span>
                    <span className="text-xl print:text-base font-black">KES {Number(receiptOrder.total_amount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-end mt-1">
                    <span className="font-bold text-gray-500 uppercase text-[10px]">Paid via:</span>
                    <span className="font-bold uppercase text-[10px]">{receiptOrder.payment_method}</span>
                  </div>
                </div>

                <div className="text-center bg-gray-100 print:bg-transparent border border-black p-3 mb-5 rounded-lg print:rounded-none">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Expected {receiptOrder.delivery_method === 'delivery' ? 'Delivery' : 'Pickup'} On:</p>
                  <p className="text-[13px] print:text-[11px] font-black">{new Date(receiptOrder.collection_time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Scan at {receiptOrder.delivery_method === 'delivery' ? 'Dispatch' : 'Pickup'}</p>
                  <div className="scale-75 print:scale-50 origin-top">
                    <Barcode value={receiptOrder.tracking_barcode || '123456789'} width={2} height={40} fontSize={14} margin={0} displayValue={true} />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 flex gap-3 print:hidden">
                <button type="button" onClick={() => setReceiptOrder(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors">Close</button>
                <button type="button" onClick={() => window.print()} className="flex-1 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">Print Receipt</button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}