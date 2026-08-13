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
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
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

  const updateQuantity = (unique_id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.unique_id === unique_id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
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
        delivery_method: deliveryMethod,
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
    return <div className="py-12 flex justify-center items-center text-slate-500 font-bold gap-3"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div> Loading POS interface...</div>;
  }

  return (
    <>
      <div className="w-full flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-7rem)] print:hidden font-sans pb-12 lg:pb-0 bg-[#FAFBFF] dark:bg-slate-900">
        
        {/* ================= LEFT PANEL: SERVICE MENU ================= */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex flex-col overflow-hidden border border-slate-100 dark:border-slate-700">
          <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 flex items-center justify-between">
            <h2 className="text-xl font-black text-[#1a1c4b] dark:text-white tracking-tight">Services & Items</h2>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tap to add</span>
          </div>
          
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-8 custom-scrollbar">
            {services.map(service => (
              <div key={service.id}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                  <h3 className="text-sm font-black text-[#1a1c4b] dark:text-indigo-400 uppercase tracking-widest">{service.name}</h3>
                  <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                </div>
                
                {/* Responsive Grid: 1 col on phones (list view), 2 on small tablets, 3 on desktops */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                  {service.pricing_rules?.map(rule => (
                    <button 
                      key={rule.id} 
                      onClick={() => addToCart(service, rule)} 
                      className="relative flex flex-col justify-between items-start text-left p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-400 dark:hover:border-indigo-500 transition-all active:scale-[0.98] group"
                    >
                      <div className="flex justify-between w-full items-start gap-2">
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm sm:text-base leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {rule.item_name}
                        </span>
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-[10px] px-2 py-1 rounded-md uppercase tracking-wider whitespace-nowrap">
                          {rule.pricing_model.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="mt-4 flex justify-between w-full items-end">
                        <span className="font-black text-lg text-[#1a1c4b] dark:text-white tabular-nums">
                          KES {parseFloat(rule.price).toLocaleString()}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-500 transition-colors text-slate-400">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= RIGHT PANEL: CART & CHECKOUT ================= */}
        <div className="w-full lg:w-[420px] bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-slate-100 dark:border-slate-700 flex flex-col overflow-hidden">
          
          <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 flex justify-between items-center">
            <h2 className="text-lg font-black text-[#1a1c4b] dark:text-white tracking-tight flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
              Current Order
            </h2>
            <span className="text-xs font-black bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 px-3 py-1.5 rounded-full">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
            </span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar min-h-[250px] lg:min-h-0 bg-slate-50/30 dark:bg-slate-900/20">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center p-6 opacity-60">
                <svg className="w-16 h-16 text-slate-300 dark:text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                <p className="text-slate-500 font-bold text-sm">Cart is empty</p>
                <p className="text-slate-400 font-medium text-xs mt-1">Tap an item to add it to the order.</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.unique_id} className="flex flex-col p-3.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm relative group">
                  <div className="flex justify-between items-start mb-3">
                    <div className="pr-6">
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{item.item_name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{item.service_name}</p>
                    </div>
                    <button type="button" onClick={() => removeFromCart(item.unique_id)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 rounded-lg transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto">
                    {/* Quantity Selector */}
                    <div className="flex items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
                      <button type="button" onClick={() => updateQuantity(item.unique_id, -1)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm rounded-md transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 12H4"></path></svg>
                      </button>
                      <span className="w-8 text-center text-sm font-black text-slate-900 dark:text-white">{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.unique_id, 1)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm rounded-md transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                      </button>
                    </div>
                    <p className="text-base font-black text-[#1a1c4b] dark:text-white tabular-nums tracking-tight">
                      {(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Checkout Form Area */}
          <div className="border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 z-10 shadow-[0_-10px_20px_rgb(0,0,0,0.03)] flex-shrink-0 relative">
            
            <form onSubmit={handleSubmitOrder}>
              
              {/* Expandable Settings Container */}
              <div className="p-4 space-y-4 max-h-[35vh] lg:max-h-[40vh] overflow-y-auto custom-scrollbar">
                
                {/* Customer Input */}
                <div className="space-y-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </div>
                    <input 
                      type="tel" 
                      required 
                      placeholder="Customer Phone" 
                      className="w-full pl-10 border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-indigo-500 font-bold outline-none transition-all" 
                      value={customerPhone} 
                      onChange={e => handlePhoneSearch(e.target.value)} 
                    />
                    {searchingCustomer && <span className="absolute right-4 top-4 text-xs font-bold text-indigo-500 flex items-center"><div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></span>}
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </div>
                    <input 
                      type="text" 
                      required 
                      placeholder="Customer Name" 
                      className="w-full pl-10 border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-indigo-500 font-bold outline-none transition-all" 
                      value={customerName} 
                      onChange={e => setCustomerName(e.target.value)} 
                    />
                  </div>
                  
                  {customerPhone.length >= 10 && !customerData && (
                    <input 
                      type="text" 
                      placeholder="Friend's Referral Code (Optional)" 
                      className="w-full border border-dashed border-emerald-300 dark:border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/5 dark:text-emerald-400 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-emerald-500 font-bold outline-none placeholder:text-emerald-600/50" 
                      value={friendReferralCode} 
                      onChange={e => setFriendReferralCode(e.target.value.toUpperCase())} 
                    />
                  )}
                </div>

                {/* Segmented Toggles (Delivery & Payment) */}
                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-700 pt-4">
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Order Method</label>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                      {['pickup', 'delivery'].map(method => (
                        <button 
                          key={method} 
                          type="button"
                          onClick={() => setDeliveryMethod(method as any)}
                          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all capitalize ${deliveryMethod === method ? 'bg-white dark:bg-slate-700 text-[#1a1c4b] dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Payment</label>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                      {['mpesa', 'cash', 'card'].map(method => (
                        <button 
                          key={method} 
                          type="button"
                          onClick={() => setPaymentMethod(method as any)}
                          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${paymentMethod === method ? 'bg-white dark:bg-slate-700 text-[#1a1c4b] dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                        >
                          {method === 'mpesa' ? 'M-Pesa' : method.charAt(0).toUpperCase() + method.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    {deliveryMethod === 'pickup' ? 'Expected Collection' : 'Expected Delivery'}
                  </label>
                  <input 
                    type="datetime-local" 
                    required 
                    className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 font-bold outline-none" 
                    value={collectionTime} 
                    onChange={e => setCollectionTime(e.target.value)} 
                  />
                </div>
              </div>

              {/* Sticky Footer Area for Total and Button */}
              <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
                {/* Loyalty Display */}
                {customerData && Number(customerData.loyalty_balance) > 0 && (
                  <div className={`mb-4 flex items-center justify-between p-3.5 rounded-xl border transition-colors cursor-pointer select-none ${useLoyaltyBalance ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20' : 'bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-700'}`} onClick={() => setUseLoyaltyBalance(!useLoyaltyBalance)}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded flex items-center justify-center border ${useLoyaltyBalance ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-300 dark:bg-slate-800 dark:border-slate-600'}`}>
                        {useLoyaltyBalance && <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${useLoyaltyBalance ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>Apply Loyalty Points</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Balance: {Number(customerData.loyalty_balance).toLocaleString()} pts</p>
                      </div>
                    </div>
                    {useLoyaltyBalance && <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">- {activeDiscount.toLocaleString()}</span>}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={submitting || cart.length === 0} 
                  className="w-full relative overflow-hidden bg-[#1a1c4b] dark:bg-indigo-600 text-white font-black tracking-wide p-4 rounded-xl hover:bg-black dark:hover:bg-indigo-500 transition-all disabled:opacity-50 shadow-[0_8px_20px_rgba(26,28,75,0.2)] group flex justify-between items-center"
                >
                  <span className="text-left">
                    <span className="block text-xs text-indigo-200 uppercase tracking-wider mb-0.5">Checkout</span>
                    <span className="text-xl">KES {totalAmount.toLocaleString()}</span>
                  </span>
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </div>
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>

      {/* ================= RECEIPT MODAL ================= */}
      {receiptOrder && (
        <>
          <style type="text/css" media="print">{`
            @page { 
              size: 58mm auto; 
              margin: 0mm; 
            }
          `}</style>

          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in print:static print:bg-transparent print:p-0 print:block">
            <div className="bg-white shadow-2xl rounded-[1.5rem] overflow-hidden text-black w-80 print:shadow-none print:w-[58mm] print:m-0 print:p-0 print:rounded-none font-mono flex flex-col max-h-[90vh]">
              
              <div className="p-6 print:p-2 overflow-y-auto flex-1 custom-scrollbar">
                <div className="text-center border-b border-dashed border-gray-400 pb-4 mb-4">
                  <h2 className="text-xl print:text-lg font-black uppercase tracking-widest">FRESHMARK</h2>
                  <p className="text-[10px] print:text-[9px] mt-1 font-bold uppercase tracking-widest text-gray-500">Dry Cleaners & Laundry</p>
                  <p className="text-[12px] print:text-[10px] mt-3 font-bold bg-gray-100 p-1.5 rounded-lg print:rounded-none print:bg-transparent">Order: {receiptOrder.order_number}</p>
                  <p className="text-[10px] print:text-[9px] text-gray-500 mt-2">{new Date(receiptOrder.created_at).toLocaleString()}</p>
                </div>

                <div className="mb-4 text-[12px] print:text-[10px] border-b border-dashed border-gray-400 pb-4 space-y-1">
                  <p><span className="font-bold text-gray-500 uppercase tracking-wider text-[10px] inline-block w-14">Client:</span> {receiptOrder.customer?.name}</p>
                  <p><span className="font-bold text-gray-500 uppercase tracking-wider text-[10px] inline-block w-14">Phone:</span> {receiptOrder.customer?.phone}</p>
                  <p className="mt-1 pt-1"><span className="font-bold text-gray-500 uppercase tracking-wider text-[10px] inline-block w-14">Method:</span> <span className="font-black uppercase">{receiptOrder.delivery_method}</span></p>
                  {receiptOrder.customer?.referral_code && (
                    <p className="mt-2 p-1.5 bg-gray-100 text-center font-bold text-[10px] uppercase rounded-md">Ref Code: {receiptOrder.customer.referral_code}</p>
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
                  <div className="flex justify-between items-end mt-3 bg-gray-100 print:bg-transparent p-2 rounded-lg print:p-0">
                    <span className="font-black uppercase tracking-widest text-sm">Total:</span>
                    <span className="text-xl print:text-base font-black">KES {Number(receiptOrder.total_amount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-end mt-2 px-1">
                    <span className="font-bold text-gray-500 uppercase text-[10px]">Paid via:</span>
                    <span className="font-bold uppercase text-[10px] bg-black text-white px-2 py-0.5 rounded print:text-black print:bg-transparent print:p-0">{receiptOrder.payment_method}</span>
                  </div>
                </div>

                <div className="text-center bg-gray-100 print:bg-transparent border border-gray-200 print:border-black p-3 mb-5 rounded-xl print:rounded-none">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Expected {receiptOrder.delivery_method === 'delivery' ? 'Delivery' : 'Pickup'} On:</p>
                  <p className="text-[13px] print:text-[11px] font-black">{new Date(receiptOrder.collection_time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Scan at {receiptOrder.delivery_method === 'delivery' ? 'Dispatch' : 'Pickup'}</p>
                  <div className="scale-75 print:scale-50 origin-top bg-white p-2 rounded-xl">
                    <Barcode value={receiptOrder.tracking_barcode || '123456789'} width={2} height={40} fontSize={14} margin={0} displayValue={true} />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3 print:hidden shadow-[0_-10px_20px_rgb(0,0,0,0.03)] relative z-10">
                <button type="button" onClick={() => setReceiptOrder(null)} className="flex-1 py-3.5 rounded-xl font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors">Close</button>
                <button type="button" onClick={() => window.print()} className="flex-1 py-3.5 rounded-xl font-black text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md">Print Receipt</button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}