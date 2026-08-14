'use client';

import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';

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
      // CRITICAL FIX: Changed api.put to api.post to match your Laravel routes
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

  if (loading) return (
    <div className="py-12 flex justify-center items-center text-slate-500 font-bold gap-3">
      <div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div> 
      Loading active orders...
    </div>
  );

  const statuses = [
    { value: 'received', label: 'Received' },
    { value: 'washing', label: 'Washing' },
    { value: 'drying', label: 'Drying' },
    { value: 'ironing', label: 'Ironing' },
    { value: 'ready_for_pickup', label: 'Ready for Pickup (Triggers WhatsApp)' },
    { value: 'ready_for_delivery', label: 'Ready for Delivery (Triggers WhatsApp)' },
    { value: 'delivered', label: 'Completed / Delivered' },
  ];

  return (
    <div className="w-full flex flex-col gap-8 relative bg-[#FAFBFF] dark:bg-slate-900 min-h-[calc(100vh-7rem)]">
      
      {/* ================= HEADER & SCANNER AREA ================= */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-slate-100 dark:border-slate-700">
        <div>
          <h2 className="text-2xl font-black text-[#1a1c4b] dark:text-white tracking-tight flex items-center gap-3">
            <svg className="w-7 h-7 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
            Operations Tracker
          </h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1.5">Manage active orders and scan barcodes to update progress.</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <form onSubmit={handleScanSubmit} className="relative w-full md:w-80">
            <input 
              type="text" 
              autoFocus
              placeholder="Scan Barcode..." 
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 text-sm font-black tracking-widest uppercase transition-all outline-none"
              disabled={isScanning}
            />
            <div className="absolute left-4 top-3.5 text-indigo-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
            </div>
            {isScanning && <span className="absolute right-4 top-3.5 text-[10px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2"><div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></span>}
          </form>

          <button onClick={fetchOrders} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:shadow-sm transition-all flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          </button>
        </div>
      </div>

      {/* ================= GRID OF ACTIVE ORDERS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-[1.5rem]">
            <svg className="w-16 h-16 text-slate-300 dark:text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
            <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No active orders right now.</p>
            <p className="text-sm font-medium text-slate-400 mt-1">New orders will appear here automatically.</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col hover:border-indigo-100 transition-colors group">
              
              {/* Card Header */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-md">{order.order_number}</span>
                    {order.payment_status === 'paid' ? (
                      <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-[10px] px-2 py-0.5 rounded-md font-black uppercase tracking-widest flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg> Paid
                      </span>
                    ) : (
                      <span className="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 text-[10px] px-2 py-0.5 rounded-md font-black uppercase tracking-widest">Unpaid</span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-[#1a1c4b] dark:text-white mt-2 leading-tight">{order.customer?.name}</h3>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">{order.customer?.phone}</p>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums tracking-tight">KES {Number(order.total_amount).toLocaleString()}</p>
                  {order.payment_status !== 'paid' && (
                    <button onClick={() => openPaymentModal(order)} className="mt-2 text-[10px] font-black text-emerald-700 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:hover:bg-emerald-500/30 px-3 py-1.5 rounded-lg transition-colors uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-sm">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                      M-Pesa
                    </button>
                  )}
                </div>
              </div>

              {/* LOCATION & PICKUP INFO (Visible only if special_instructions exist) */}
              {order.special_instructions && order.special_instructions.includes('Distance:') && (
                <div className="px-5 pt-4 pb-0">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl p-3.5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/10 rounded-bl-[100px] pointer-events-none"></div>
                    <div className="flex items-center gap-2 mb-1.5 text-indigo-700 dark:text-indigo-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                      <p className="text-[10px] font-black uppercase tracking-widest">Online Pickup Request</p>
                    </div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed">{order.special_instructions}</p>
                    {order.collection_time && (
                      <div className="mt-2.5 pt-2.5 border-t border-indigo-100 dark:border-indigo-800/50 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Requested For:</span>
                        <span className="text-xs font-black text-indigo-700 dark:text-indigo-300">{new Date(order.collection_time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Order Items */}
              <div className="p-5 flex-1 space-y-2 mt-auto">
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  Order Contents <span className="flex-1 h-px bg-slate-100 dark:bg-slate-700"></span>
                </p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <span className="text-slate-700 dark:text-slate-300 font-bold">{item.pricing_rule?.item_name || 'Service Item'}</span>
                    <span className="text-slate-400 dark:text-slate-500 font-black bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-100 dark:border-slate-700">x{item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Status Updater */}
              <div className="p-5 border-t border-slate-100 dark:border-slate-700 bg-slate-50/30 dark:bg-slate-800/30">
                <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Update Stage</label>
                <div className="relative">
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                    className={`w-full appearance-none bg-white dark:bg-slate-900 border ${updatingId === order.id ? 'border-indigo-500 ring-2 ring-indigo-500/20 opacity-70' : 'border-slate-200 dark:border-slate-600 group-hover:border-indigo-200'} rounded-xl py-3 pl-4 pr-10 text-sm font-bold text-[#1a1c4b] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer disabled:cursor-not-allowed shadow-sm`}
                  >
                    {statuses.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-400">
                    {updatingId === order.id ? (
                      <svg className="animate-spin w-5 h-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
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
          <div className="bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-2xl overflow-hidden w-full max-w-2xl flex flex-col max-h-[90vh]">
            
            <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start bg-slate-50/50 dark:bg-slate-800/50">
              <div>
                <h3 className="text-2xl font-black text-[#1a1c4b] dark:text-white flex items-center gap-3">
                  <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
                  {selectedOrder.order_number}
                </h3>
                <p className="text-sm font-medium text-slate-500 mt-2">
                  Client: <span className="font-black text-slate-700 dark:text-slate-300">{selectedOrder.customer?.name}</span> ({selectedOrder.customer?.phone})
                </p>
              </div>
              <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border bg-white shadow-sm text-indigo-600 border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400`}>
                {selectedOrder.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-white dark:bg-slate-800">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                Update Order Status <span className="flex-1 h-px bg-slate-100 dark:bg-slate-700"></span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {statuses.map((s) => (
                  <button
                    key={s.value}
                    disabled={updatingId === selectedOrder.id || selectedOrder.status === s.value}
                    onClick={() => handleStatusChange(selectedOrder.id, s.value)}
                    className={`p-4 rounded-xl border-2 text-xs font-black uppercase tracking-wider transition-all
                      ${selectedOrder.status === s.value 
                        ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-400 dark:text-indigo-500 border-indigo-100 dark:border-indigo-500/20 cursor-not-allowed' 
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-700 hover:border-indigo-400 hover:text-indigo-600 hover:shadow-md active:scale-95'
                      }`}
                  >
                    {s.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-700 flex justify-end">
              <button 
                onClick={() => setScannedOrderModalOpen(false)}
                className="px-8 py-3.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl font-black text-slate-600 dark:text-slate-300 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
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
          <div className="bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md overflow-hidden">
            
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 flex justify-between items-center">
              <h3 className="text-lg font-black text-[#1a1c4b] dark:text-white flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                </span>
                M-Pesa Checkout
              </h3>
              <button onClick={() => setPaymentModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <form onSubmit={triggerSTKPush} className="p-6 md:p-8">
              <div className="mb-6 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Amount Due</p>
                <p className="text-4xl font-black text-[#1a1c4b] dark:text-white tabular-nums tracking-tight">KES {Number(selectedOrder.total_amount).toLocaleString()}</p>
              </div>

              <div className="mb-8">
                <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2.5">Customer Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  </div>
                  <input 
                    type="tel" 
                    required 
                    className="w-full pl-11 border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-xl p-3.5 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white transition-shadow" 
                    value={paymentPhone} 
                    onChange={e => setPaymentPhone(e.target.value)} 
                  />
                </div>
                <p className="text-[11px] font-bold text-slate-400 mt-2.5">A secure payment prompt will be sent instantly to this number.</p>
              </div>

              <button 
                type="submit" 
                disabled={isSendingPayment} 
                className="w-full bg-emerald-600 text-white font-black tracking-wide py-4 rounded-xl hover:bg-emerald-700 transition-colors disabled:bg-slate-300 disabled:dark:bg-slate-700 shadow-[0_8px_20px_rgba(5,150,105,0.2)] flex justify-center items-center gap-2"
              >
                {isSendingPayment ? (
                  <>
                    <svg className="animate-spin w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    SENDING PROMPT...
                  </>
                ) : 'SEND M-PESA PROMPT'}
              </button>
            </form>
            
          </div>
        </div>
      )}

    </div>
  );
}