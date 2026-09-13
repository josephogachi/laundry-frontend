'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Barcode from 'react-barcode';

// --- Shared Interfaces ---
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

// --- Uniform Line-Icon Set (Matching Overview Page) ---
const Icon = {
  Package: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 8l8-4.2L20 8v8l-8 4.2L4 16V8z" strokeLinejoin="round" />
      <path d="M4 8l8 4 8-4M12 12v8.2" strokeLinejoin="round" />
    </svg>
  ),
  Clipboard: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="6" y="4" width="12" height="17" rx="1.5" />
      <rect x="9" y="2.5" width="6" height="3" rx="1" />
      <path d="M9 11h6M9 15h6" strokeLinecap="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 7h16M9.5 7V4.8c0-.4.4-.8.9-.8h3.2c.5 0 .9.4.9.8V7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 7l.8 12.2c0 .9.8 1.6 1.7 1.6h6c.9 0 1.7-.7 1.7-1.6L17.5 7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11v5M14 11v5" strokeLinecap="round" />
    </svg>
  ),
  User: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 4-7 8-7s8 3 8 7" strokeLinecap="round" />
    </svg>
  ),
  Phone: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" strokeLinecap="round" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  ),
  Minus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M5 12h14" strokeLinecap="round" />
    </svg>
  ),
  ArrowRight: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 12h16M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Tag: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82zM7 7h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
};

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
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'unpaid'>('paid');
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
  
  // Conversion rate: 25 points = Ksh 10 => 1 point = Ksh 0.40
  const loyaltyPointsBalance = Number(customerData?.loyalty_balance || 0);
  const maxLoyaltyDiscount = loyaltyPointsBalance * 0.40;

  const activeDiscount = (useLoyaltyBalance && customerData) 
    ? Math.min(subtotalAmount, maxLoyaltyDiscount) 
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
        payment_status: paymentStatus,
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
      setPaymentStatus('paid');
      setCollectionTime(getDefaultCollectionTime());
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.message || 'Failed to place order'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center items-center text-slate-500 text-sm font-medium gap-3">
        <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin"></div>
        Loading POS interface…
      </div>
    );
  }

  return (
    <>
      <div className="w-full flex flex-col lg:flex-row gap-5 lg:h-[calc(100vh-7rem)] print:hidden font-sans pb-12 lg:pb-0 bg-[#F4F5F7] dark:bg-slate-900">
        
        {/* ================= LEFT PANEL: SERVICE MENU ================= */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/40">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Icon.Package className="w-4 h-4 text-slate-500" />
              Services & Items
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Select to add</span>
          </div>
          
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-8 custom-scrollbar">
            {services.map(service => (
              <div key={service.id}>
                <div className="mb-4 border-b border-slate-100 dark:border-slate-700/50 pb-2">
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                    {service.name}
                  </h3>
                </div>
                
                {/* Classic Grid layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {service.pricing_rules?.map(rule => (
                    <button 
                      key={rule.id} 
                      onClick={() => addToCart(service, rule)} 
                      className="group flex flex-col justify-between text-left p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-sm hover:border-slate-400 dark:hover:border-slate-500 hover:shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                    >
                      <div className="flex justify-between w-full items-start gap-2 mb-3">
                        <span className="font-medium text-slate-800 dark:text-slate-200 text-sm leading-tight group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                          {rule.item_name}
                        </span>
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-medium px-2 py-0.5 rounded-sm uppercase tracking-wider whitespace-nowrap">
                          {rule.pricing_model.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="flex justify-between w-full items-end mt-auto">
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          KES {parseFloat(rule.price).toLocaleString()}
                        </span>
                        <div className="w-6 h-6 rounded-sm bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-900 transition-colors">
                          <Icon.Plus className="w-3.5 h-3.5" />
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
        <div className="w-full lg:w-[400px] bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
          
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Icon.Clipboard className="w-4 h-4 text-slate-500" />
              Current Order
            </h2>
            <span className="text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-sm">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
            </span>

          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-0 custom-scrollbar min-h-[250px] lg:min-h-0">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center p-6 opacity-70">
                <Icon.Package className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-slate-500 font-medium text-sm">Cart is empty</p>
                <p className="text-slate-400 text-xs mt-1">Select an item from the menu.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {cart.map(item => (
                  <div key={item.unique_id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                    <div className="flex justify-between items-start mb-2.5">
                      <div className="pr-4">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">{item.item_name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.service_name}</p>
                      </div>
                      <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-600 transition-colors p-1">
                        <Icon.X className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-slate-200 dark:border-slate-600 rounded-sm overflow-hidden bg-white dark:bg-slate-900">
                        <button type="button" onClick={() => updateQuantity(item.unique_id, -1)} className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                          <Icon.Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-slate-900 dark:text-white tabular-nums border-x border-slate-200 dark:border-slate-600">{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.unique_id, 1)} className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                          <Icon.Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                        KES {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checkout Form Area */}
          <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 z-10 flex-shrink-0 relative">
            <form onSubmit={handleSubmitOrder}>
              <div className="p-4 space-y-4 max-h-[35vh] lg:max-h-[45vh] overflow-y-auto custom-scrollbar">
                
                {/* Customer Input */}
                <div className="space-y-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon.Phone className="h-4 w-4 text-slate-400" />
                    </div>
                    <input 
                      type="tel" 
                      required 
                      placeholder="Customer Phone" 
                      className="w-full pl-9 border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-sm p-2 text-sm focus:ring-1 focus:ring-slate-900 dark:focus:ring-slate-400 focus:border-slate-900 dark:focus:border-slate-400 outline-none transition-all tabular-nums" 
                      value={customerPhone} 
                      onChange={e => handlePhoneSearch(e.target.value)} 
                    />
                    {searchingCustomer && <span className="absolute right-3 top-2.5"><div className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin"></div></span>}
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon.User className="h-4 w-4 text-slate-400" />
                    </div>
                    <input 
                      type="text" 
                      required 
                      placeholder="Customer Name" 
                      className="w-full pl-9 border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-sm p-2 text-sm focus:ring-1 focus:ring-slate-900 dark:focus:ring-slate-400 focus:border-slate-900 dark:focus:border-slate-400 outline-none transition-all" 
                      value={customerName} 
                      onChange={e => setCustomerName(e.target.value)} 
                    />
                  </div>
                  
                  {customerPhone.length >= 10 && !customerData && (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon.Tag className="h-4 w-4 text-slate-400" />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Referral Code (Optional)" 
                        className="w-full pl-9 border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 dark:text-white rounded-sm p-2 text-sm focus:ring-1 focus:ring-slate-900 outline-none" 
                        value={friendReferralCode} 
                        onChange={e => setFriendReferralCode(e.target.value.toUpperCase())} 
                      />
                    </div>
                  )}
                </div>

                {/* Segmented Toggles (Method & Status) */}
                <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Order Method</label>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-sm border border-slate-200 dark:border-slate-700">
                      {['pickup', 'delivery'].map(method => (
                        <button 
                          key={method} 
                          type="button"
                          onClick={() => setDeliveryMethod(method as any)}
                          className={`flex-1 py-1.5 text-xs font-medium rounded-sm transition-colors capitalize ${deliveryMethod === method ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 border border-transparent'}`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Payment Status</label>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-sm border border-slate-200 dark:border-slate-700">
                      {['paid', 'unpaid'].map(status => (
                        <button 
                          key={status} 
                          type="button"
                          onClick={() => setPaymentStatus(status as any)}
                          className={`flex-1 py-1.5 text-xs font-medium rounded-sm transition-colors uppercase ${paymentStatus === status ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 border border-transparent'}`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Payment Method & Collection Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Payment Method</label>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-sm border border-slate-200 dark:border-slate-700">
                      {['mpesa', 'cash', 'card'].map(method => (
                        <button 
                          key={method} 
                          type="button"
                          onClick={() => setPaymentMethod(method as any)}
                          className={`flex-1 py-1.5 text-xs font-medium rounded-sm transition-colors ${paymentMethod === method ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 border border-transparent'}`}
                        >
                          {method === 'mpesa' ? 'M-Pesa' : method.charAt(0).toUpperCase() + method.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">
                      {deliveryMethod === 'pickup' ? 'Expected Collection' : 'Expected Delivery'}
                    </label>
                    <input 
                      type="datetime-local" 
                      required 
                      className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded-sm p-1.5 text-sm focus:ring-1 focus:ring-slate-900 outline-none" 
                      value={collectionTime} 
                      onChange={e => setCollectionTime(e.target.value)} 
                    />
                  </div>
                </div>
              </div>

              {/* Footer Area for Total and Button */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-700">
                {/* Loyalty Display */}
                {customerData && loyaltyPointsBalance > 0 && (
                  <div 
                    className={`mb-4 flex items-center justify-between p-3 rounded-sm border transition-colors cursor-pointer select-none ${useLoyaltyBalance ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/30' : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`} 
                    onClick={() => setUseLoyaltyBalance(!useLoyaltyBalance)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-sm flex items-center justify-center border ${useLoyaltyBalance ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300 dark:bg-slate-700 dark:border-slate-600'}`}>
                        {useLoyaltyBalance && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${useLoyaltyBalance ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}>Apply Loyalty Points</p>
                        <p className="text-xs text-slate-500 tabular-nums">Balance: {loyaltyPointsBalance.toLocaleString()} pts (Worth KES {maxLoyaltyDiscount.toLocaleString()})</p>
                      </div>
                    </div>
                    {useLoyaltyBalance && <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400 tabular-nums">- KES {activeDiscount.toLocaleString()}</span>}
                  </div>
                )}

                {/* Ledger Summary */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">KES {subtotalAmount.toLocaleString()}</span>
                  </div>
                  {useLoyaltyBalance && activeDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Discount</span>
                      <span className="font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">- KES {activeDiscount.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <button 
                  type="submit" 
                  disabled={submitting || cart.length === 0} 
                  className="w-full bg-slate-900 dark:bg-indigo-600 text-white font-semibold text-sm p-3 rounded-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors disabled:opacity-50 flex justify-between items-center group"
                >
                  <span>Checkout</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base tabular-nums">KES {totalAmount.toLocaleString()}</span>
                    <Icon.ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
            <div className="bg-white shadow-xl rounded-md border border-slate-200 overflow-hidden text-slate-900 w-80 print:shadow-none print:w-[58mm] print:m-0 print:p-0 print:border-none print:rounded-none font-mono flex flex-col max-h-[90vh]">
              
              <div className="p-6 print:p-2 overflow-y-auto flex-1 custom-scrollbar">
                <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
                  <h2 className="text-xl print:text-lg font-bold uppercase tracking-widest">FRESHMARK</h2>
                  <p className="text-[10px] print:text-[9px] mt-1 font-medium uppercase tracking-widest text-slate-500">Dry Cleaners & Laundry</p>
                  <p className="text-xs print:text-[10px] mt-3 font-semibold bg-slate-100 p-1.5 rounded-sm print:rounded-none print:bg-transparent">Order: {receiptOrder.order_number}</p>
                  <p className="text-[10px] print:text-[9px] text-slate-500 mt-2">{new Date(receiptOrder.created_at).toLocaleString()}</p>
                </div>

                <div className="mb-4 text-xs print:text-[10px] border-b border-dashed border-slate-300 pb-4 space-y-1">
                  <p><span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px] inline-block w-14">Client:</span> {receiptOrder.customer?.name}</p>
                  <p><span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px] inline-block w-14">Phone:</span> {receiptOrder.customer?.phone}</p>
                  <p className="mt-1 pt-1"><span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px] inline-block w-14">Method:</span> <span className="font-bold uppercase">{receiptOrder.delivery_method}</span></p>
                  {receiptOrder.customer?.referral_code && (
                    <p className="mt-2 p-1.5 border border-slate-200 text-center font-semibold text-[10px] uppercase rounded-sm">Ref Code: {receiptOrder.customer.referral_code}</p>
                  )}
                </div>

                <div className="border-b border-solid border-slate-800 pb-3 mb-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    <span>Item</span>
                    <span>Amt</span>
                  </div>
                  {receiptOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-start text-xs print:text-[10px] mb-2 leading-tight">
                      <div className="pr-2">
                        <p className="font-semibold">{item.pricing_rule?.item_name || 'Service Item'}</p>
                        <p className="text-[10px] text-slate-500">x{item.quantity} @ {Number(item.unit_price).toLocaleString()}</p>
                      </div>
                      <p className="font-semibold">{Number(item.subtotal).toLocaleString()}</p>
                    </div>
                  ))}
                </div>

                <div className="border-b border-dashed border-slate-300 pb-4 mb-4 text-xs print:text-[10px]">
                  <div className="flex justify-between mb-1.5">
                    <span className="font-semibold text-slate-500 uppercase">Subtotal:</span>
                    <span className="font-semibold">{(Number(receiptOrder.total_amount) + Number(receiptOrder.discount)).toLocaleString()}</span>
                  </div>
                  {Number(receiptOrder.discount) > 0 && (
                    <div className="flex justify-between mb-1.5">
                      <span className="font-semibold text-slate-500 uppercase">Discount:</span>
                      <span className="font-semibold">- {Number(receiptOrder.discount).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-end mt-3 bg-slate-50 print:bg-transparent p-2 border border-slate-200 print:border-none rounded-sm print:p-0">
                    <span className="font-bold uppercase tracking-widest text-sm">Total:</span>
                    <span className="text-xl print:text-base font-bold tabular-nums">KES {Number(receiptOrder.total_amount).toLocaleString()}</span>
                  </div>
                  
                  {/* Updated Payment Status Indicator */}
                  <div className="flex justify-between items-end mt-3 px-1">
                    <span className="font-semibold text-slate-500 uppercase text-[10px]">Status:</span>
                    <span className={`font-semibold uppercase text-[10px] border px-2 py-0.5 rounded-sm print:border-none print:p-0 ${receiptOrder.payment_status === 'paid' ? 'border-slate-800' : 'border-slate-400'}`}>
                      {receiptOrder.payment_status} {receiptOrder.payment_status === 'paid' ? `(${receiptOrder.payment_method})` : ''}
                    </span>
                  </div>

                  {receiptOrder.payment_status === 'unpaid' && (
                    <div className="flex justify-between items-end mt-2 px-1 bg-slate-100 print:bg-transparent p-1">
                      <span className="font-bold text-slate-700 print:text-black uppercase text-[10px]">Balance Due:</span>
                      <span className="font-bold uppercase text-[11px]">KES {Number(receiptOrder.total_amount).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="text-center bg-slate-50 print:bg-transparent border border-slate-200 print:border-slate-800 p-3 mb-5 rounded-sm print:rounded-none">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Expected {receiptOrder.delivery_method === 'delivery' ? 'Delivery' : 'Pickup'} On:</p>
                  <p className="text-[13px] print:text-[11px] font-bold">{new Date(receiptOrder.collection_time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-2">Scan at {receiptOrder.delivery_method === 'delivery' ? 'Dispatch' : 'Pickup'}</p>
                  <div className="scale-75 print:scale-50 origin-top bg-white p-2 border border-slate-200 print:border-none rounded-sm">
                    <Barcode value={receiptOrder.tracking_barcode || '123456789'} width={2} height={40} fontSize={14} margin={0} displayValue={true} />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3 print:hidden relative z-10">
                <button type="button" onClick={() => setReceiptOrder(null)} className="flex-1 py-2.5 rounded-sm font-medium text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 transition-colors">Close</button>
                <button type="button" onClick={() => window.print()} className="flex-1 py-2.5 rounded-sm font-medium text-white bg-slate-900 hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                  Print
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}