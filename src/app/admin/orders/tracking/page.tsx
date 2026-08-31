'use client';

import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';

// --- Shared Interfaces ---
interface Order {
  id: number;
  order_number: string;
  tracking_barcode: string;
  status: string;
  payment_status: string;
  total_amount: number;
  created_at: string;
  special_instructions?: string;
  collection_time?: string;
  customer: {
    name: string;
    phone: string;
  };
  items: {
    quantity: number;
    unit_price?: string;
    subtotal?: string;
    pricing_rule: {
      item_name: string;
    }
  }[];
}

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Tracker: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Search: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 21l-4.35-4.35M19 11a8 8 0 11-16 0 8 8 0 0116 0z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Refresh: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Phone: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" strokeLinecap="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Check: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  MapPin: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function OrderTrackingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  
  // Track known orders to prevent duplicate notifications
  const knownOrderIds = useRef<Set<number>>(new Set());
  
  // M-Pesa Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [paymentPhone, setPaymentPhone] = useState('');
  const [isSendingPayment, setIsSendingPayment] = useState(false);

  // Barcode Scanner State
  const [barcodeInput, setBarcodeInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedOrderModalOpen, setScannedOrderModalOpen] = useState(false);

  // Request browser notification permissions on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/staff/pos/orders');
      const fetchedOrders: Order[] = response.data;
      
      // Check for brand new online orders to trigger notifications
      if (knownOrderIds.current.size > 0) {
        const newOrders = fetchedOrders.filter(o => !knownOrderIds.current.has(o.id));
        
        newOrders.forEach(order => {
          // Check if this is an online geofenced order
          if (order.special_instructions && order.special_instructions.includes('Distance:')) {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('🚨 New Kitengela Pickup Request!', {
                body: `${order.customer.name} requested a pickup.\n${order.special_instructions}`,
                icon: '/favicon.ico', 
              });
            }
          }
        });
      }

      // Update the known IDs list and state
      fetchedOrders.forEach(o => knownOrderIds.current.add(o.id));
      setOrders(fetchedOrders);

    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Auto-refresh the board every 30 seconds to catch new online orders
    const interval = setInterval(() => {
      fetchOrders();
    }, 30000);

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await api.post(`/staff/pos/orders/${orderId}/status`, { status: newStatus });
      
      if (newStatus === 'delivered' || newStatus === 'cancelled') {
        setOrders(orders.filter(o => o.id !== orderId));
        if (selectedOrder?.id === orderId) setScannedOrderModalOpen(false);
      } else {
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        if (selectedOrder?.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      }
    } catch (err) {
      alert('Failed to update status. Please check your connection.');
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  // --- SCANNER LOGIC ---
  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    setIsScanning(true);
    try {
      const response = await api.get(`/staff/pos/orders/scan/${barcodeInput.trim()}`);
      setSelectedOrder(response.data);
      setScannedOrderModalOpen(true);
      setBarcodeInput('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Order not found for this barcode');
    } finally {
      setIsScanning(false);
    }
  };

  // --- M-PESA LOGIC ---
  const openPaymentModal = (order: Order) => {
    setSelectedOrder(order);
    setPaymentPhone(order.customer.phone);
    setPaymentModalOpen(true);
  };

  const triggerSTKPush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    
    setIsSendingPayment(true);
    try {
      await api.post('/staff/mpesa/pay', {
        order_id: selectedOrder.id,
        phone: paymentPhone
      });
      alert('STK Push sent! Waiting for customer to enter PIN on their phone.');
      setPaymentModalOpen(false);
    } catch (err: any) {
      console.error(err);
      alert(`Error sending STK Push: ${err.response?.data?.message || 'Failed'}`);
    } finally {
      setIsSendingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center items-center text-slate-500 text-sm font-medium gap-3">
        <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin"></div>
        Loading active orders…
      </div>
    );
  }

  const statuses = [
    { value: 'received', label: 'Received' },
    { value: 'washing', label: 'Washing' },
    { value: 'drying', label: 'Drying' },
    { value: 'ironing', label: 'Ironing' },
    { value: 'ready_for_pickup', label: 'Ready for Pickup (Triggers WA)' },
    { value: 'ready_for_delivery', label: 'Ready for Delivery (Triggers WA)' },
    { value: 'delivered', label: 'Completed / Delivered' },
  ];

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'received':
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      case 'washing':
      case 'drying':
      case 'ironing':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20';
      case 'ready_for_pickup':
      case 'ready_for_delivery':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 relative bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-12">
      
      {/* ================= HEADER & SCANNER AREA ================= */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.Tracker className="w-5 h-5 text-slate-500" />
            Operations Tracker
          </h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Manage active orders and scan barcodes to update progress.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <form onSubmit={handleScanSubmit} className="relative w-full md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Icon.Search className="w-4 h-4" />
            </div>
            <input 
              type="text" 
              autoFocus
              placeholder="Scan Barcode..." 
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="w-full pl-9 pr-8 py-2 border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 text-sm font-medium uppercase transition-colors outline-none"
              disabled={isScanning}
            />
            {isScanning && <div className="absolute right-3 top-2.5"><Icon.Spinner className="w-4 h-4 text-slate-400" /></div>}
          </form>

          <button onClick={fetchOrders} className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-sm transition-colors flex items-center justify-center">
            <Icon.Refresh className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ================= GRID OF ACTIVE ORDERS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {orders.length === 0 ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-md">
            <Icon.Tracker className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">No active orders right now.</p>
            <p className="text-xs text-slate-500 mt-1">New orders will appear here automatically.</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 flex flex-col hover:border-slate-300 dark:hover:border-slate-500 transition-colors">
              
              {/* Card Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-900/20 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider bg-slate-200/50 dark:bg-slate-700 px-2 py-0.5 rounded-sm border border-slate-200 dark:border-slate-600">
                      {order.order_number}
                    </span>
                    {order.payment_status === 'paid' ? (
                      <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase tracking-wider flex items-center gap-1">
                        <Icon.Check className="w-3 h-3" /> Paid
                      </span>
                    ) : (
                      <span className="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase tracking-wider">
                        Unpaid
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-tight">{order.customer?.name}</h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">{order.customer?.phone}</p>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                    KES {Number(order.total_amount).toLocaleString()}
                  </p>
                  {order.payment_status !== 'paid' && (
                    <button onClick={() => openPaymentModal(order)} className="mt-2 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-400 dark:hover:bg-emerald-500/20 px-2.5 py-1 rounded-sm transition-colors uppercase tracking-wider flex items-center gap-1.5">
                      <Icon.Phone className="w-3 h-3" /> M-Pesa
                    </button>
                  )}
                </div>
              </div>

              {/* LOCATION & PICKUP INFO */}
              {order.special_instructions && order.special_instructions.includes('Distance:') && (
                <div className="px-5 pt-4 pb-0">
                  <div className="bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/50 rounded-sm p-3 relative">
                    <div className="flex items-center gap-2 mb-1.5 text-indigo-700 dark:text-indigo-400">
                      <Icon.MapPin className="w-3.5 h-3.5" />
                      <p className="text-[10px] font-semibold uppercase tracking-wider">Online Pickup Request</p>
                    </div>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{order.special_instructions}</p>
                    {order.collection_time && (
                      <div className="mt-2 pt-2 border-t border-indigo-100 dark:border-indigo-800/50 flex justify-between items-center">
                        <span className="text-[10px] font-medium text-indigo-500 uppercase">Requested For:</span>
                        <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{new Date(order.collection_time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Order Items */}
              <div className="p-4 sm:p-5 flex-1 mt-auto">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">Order Contents</p>
                <div className="space-y-1.5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{item.pricing_rule?.item_name || 'Service Item'}</span>
                      <span className="text-slate-500 font-semibold tabular-nums">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Updater */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20">
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Update Stage</label>
                <div className="relative">
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                    className={`w-full appearance-none bg-white dark:bg-slate-900 border ${updatingId === order.id ? 'border-slate-300 opacity-70' : 'border-slate-200 dark:border-slate-600'} rounded-sm py-2 pl-3 pr-8 text-sm font-medium text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all cursor-pointer disabled:cursor-not-allowed`}
                  >
                    {statuses.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                    {updatingId === order.id ? (
                      <Icon.Spinner className="w-4 h-4" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M19 9l-7 7-7-7"></path></svg>
                    )}
                  </div>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* ================= SCANNED ORDER MODAL ================= */}
      {scannedOrderModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 shadow-xl w-full max-w-xl flex flex-col max-h-[90vh]">
            
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-start bg-slate-50 dark:bg-slate-900/40">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Icon.Search className="w-5 h-5 text-slate-500" />
                  {selectedOrder.order_number}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Client: <span className="font-medium text-slate-800 dark:text-slate-200">{selectedOrder.customer?.name}</span> ({selectedOrder.customer?.phone})
                </p>
              </div>
              <span className={`px-2 py-1 rounded-sm text-[10px] font-semibold uppercase tracking-wider border ${getStatusColor(selectedOrder.status)}`}>
                {selectedOrder.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Update Status
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                {statuses.map((s) => (
                  <button
                    key={s.value}
                    disabled={updatingId === selectedOrder.id || selectedOrder.status === s.value}
                    onClick={() => handleStatusChange(selectedOrder.id, s.value)}
                    className={`p-3 rounded-sm border text-xs font-semibold transition-colors flex items-center justify-center text-center
                      ${selectedOrder.status === s.value 
                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-600 cursor-not-allowed' 
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 hover:text-slate-900 dark:hover:border-slate-400 dark:hover:text-white'
                      }`}
                  >
                    {s.label.split(' (')[0]} 
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-700 flex justify-end">
              <button 
                onClick={() => setScannedOrderModalOpen(false)}
                className="px-6 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-sm font-medium text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Close Scanner
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ================= M-PESA PAYMENT MODAL ================= */}
      {paymentModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 shadow-xl w-full max-w-sm overflow-hidden flex flex-col">
            
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Icon.Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
                M-Pesa Checkout
              </h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={triggerSTKPush} className="p-5 sm:p-6">
              <div className="mb-5 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-sm border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-xs font-medium text-slate-500 mb-1">Amount Due</p>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">KES {Number(selectedOrder.total_amount).toLocaleString()}</p>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Customer Phone Number</label>
                <input 
                  type="tel" 
                  required 
                  className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:text-white transition-all tabular-nums" 
                  value={paymentPhone} 
                  onChange={e => setPaymentPhone(e.target.value)} 
                />
                <p className="text-xs text-slate-500 mt-2">A payment prompt will be sent instantly to this number.</p>
              </div>

              <button 
                type="submit" 
                disabled={isSendingPayment} 
                className="w-full bg-emerald-600 text-white font-medium text-sm py-2.5 rounded-sm hover:bg-emerald-700 transition-colors disabled:bg-slate-300 disabled:dark:bg-slate-700 flex justify-center items-center gap-2"
              >
                {isSendingPayment ? (
                  <>
                    <Icon.Spinner className="w-4 h-4 text-white" />
                    Sending...
                  </>
                ) : 'Send M-Pesa Prompt'}
              </button>
            </form>
            
          </div>
        </div>
      )}

    </div>
  );
}