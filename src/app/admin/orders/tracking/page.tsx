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
                icon: '/favicon.ico', // Will use your app's default icon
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
      await api.put(`/staff/pos/orders/${orderId}/status`, { status: newStatus });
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
      alert('Failed to update status.');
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

  if (loading) return <div className="py-10 text-slate-500 animate-pulse font-bold tracking-widest uppercase text-sm">Loading active orders...</div>;

  const statuses = [
    { value: 'received', label: 'Received' },
    { value: 'washing', label: 'Washing' },
    { value: 'drying', label: 'Drying' },
    { value: 'ironing', label: 'Ironing' },
    { value: 'ready', label: 'Ready (Triggers WhatsApp)' },
    { value: 'delivered', label: 'Delivered' },
  ];

  return (
    <div className="w-full flex flex-col gap-6 relative">
      
      {/* Header & Scanner Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Order Tracking</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage active orders and update their progress.</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <form onSubmit={handleScanSubmit} className="relative w-full md:w-72">
            <input 
              type="text" 
              autoFocus
              placeholder="Scan Barcode here..." 
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-lg shadow-inner focus:ring-2 focus:ring-indigo-500 text-sm font-mono uppercase"
              disabled={isScanning}
            />
            <div className="absolute left-3 top-2.5 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path></svg>
            </div>
            {isScanning && <span className="absolute right-3 top-2.5 text-[10px] font-bold text-indigo-500 uppercase">Scanning...</span>}
          </form>

          <button onClick={fetchOrders} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors flex items-center gap-2 whitespace-nowrap">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Grid of Active Orders */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-xl">
            <p className="text-slate-500 dark:text-slate-400">No active orders currently processing.</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
              
              {/* Card Header */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{order.order_number}</span>
                    {order.payment_status === 'paid' ? (
                      <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Paid</span>
                    ) : (
                      <span className="bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Unpaid</span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{order.customer?.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{order.customer?.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                  {order.payment_status !== 'paid' && (
                    <button onClick={() => openPaymentModal(order)} className="mt-2 text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 px-3 py-1.5 rounded-md transition-colors w-full flex items-center justify-center gap-1 shadow-sm">
                      Pay via M-Pesa
                    </button>
                  )}
                </div>
              </div>

              {/* LOCATION & PICKUP INFO (Visible only if special_instructions exist) */}
              {order.special_instructions && order.special_instructions.includes('Distance:') && (
                <div className="px-5 pt-4 pb-2">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 mb-1 text-indigo-700 dark:text-indigo-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                      <p className="text-xs font-bold uppercase tracking-wider">Online Pickup Request</p>
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{order.special_instructions}</p>
                    {order.collection_time && (
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-bold">
                        Requested Time: {new Date(order.collection_time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Order Items */}
              <div className="p-5 flex-1 bg-slate-50/50 dark:bg-slate-900/50 space-y-2 mt-auto">
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Order Contents</p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{item.pricing_rule?.item_name || 'Service Item'}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-bold">x{item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Status Updater */}
              <div className="p-5 border-t border-slate-100 dark:border-slate-700">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Update Stage</label>
                <div className="relative">
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                    className={`w-full appearance-none bg-white dark:bg-slate-900 border ${updatingId === order.id ? 'border-indigo-500 ring-2 ring-indigo-500/20 opacity-70' : 'border-slate-200 dark:border-slate-600'} rounded-lg py-2.5 pl-4 pr-10 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer disabled:cursor-not-allowed`}
                  >
                    {statuses.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                    {updatingId === order.id ? (
                      <svg className="animate-spin w-4 h-4 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    )}
                  </div>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* Scanned Order Modal */}
      {scannedOrderModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden w-full max-w-2xl flex flex-col max-h-[90vh]">
            
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">{selectedOrder.order_number}</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Customer: <span className="font-bold text-slate-700 dark:text-slate-300">{selectedOrder.customer?.name}</span> ({selectedOrder.customer?.phone})
                </p>
              </div>
              <span className={`px-3 py-1 rounded-md text-xs font-bold uppercase border bg-slate-100 text-slate-700 border-slate-200`}>
                {selectedOrder.status}
              </span>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Update Status</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {statuses.map((s) => (
                  <button
                    key={s.value}
                    disabled={updatingId === selectedOrder.id || selectedOrder.status === s.value}
                    onClick={() => handleStatusChange(selectedOrder.id, s.value)}
                    className={`p-3 rounded-lg border text-sm font-bold uppercase transition-all
                      ${selectedOrder.status === s.value 
                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-600 cursor-not-allowed' 
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-indigo-500 hover:text-indigo-600 hover:shadow-sm'
                      }`}
                  >
                    {s.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex justify-end">
              <button 
                onClick={() => setScannedOrderModalOpen(false)}
                className="px-6 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
              >
                Close Scanner
              </button>
            </div>

          </div>
        </div>
      )}

      {/* M-Pesa Payment Modal */}
      {paymentModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                </span>
                M-Pesa Express Checkout
              </h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-slate-400 hover:text-slate-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <form onSubmit={triggerSTKPush} className="p-6">
              <div className="mb-6 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Amount Due</p>
                <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">KES {Number(selectedOrder.total_amount).toLocaleString()}</p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Customer Phone Number</label>
                <input 
                  type="tel" 
                  required 
                  className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white transition-shadow" 
                  value={paymentPhone} 
                  onChange={e => setPaymentPhone(e.target.value)} 
                />
                <p className="text-xs text-slate-500 mt-2">A payment prompt will be sent instantly to this number.</p>
              </div>

              <button 
                type="submit" 
                disabled={isSendingPayment} 
                className="w-full bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-slate-300 disabled:dark:bg-slate-700 shadow-sm flex justify-center items-center gap-2"
              >
                {isSendingPayment ? (
                  <>
                    <svg className="animate-spin w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Sending Prompt...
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