import { useState, useEffect, ChangeEvent } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, Order } from '../types';
import { CreditCard, History, Upload, CheckCircle2, Clock, XCircle, Landmark } from 'lucide-react';

export default function UserDashboard({ profile }: { profile: Profile | null }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (profile) fetchOrders();
  }, [profile]);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', profile?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleActivateSubscription = async () => {
    if (!selectedFile || !profile) return;

    setUploading(true);
    try {
      // 1. Upload file to Supabase Storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${profile.id}-${Math.random()}.${fileExt}`;
      const filePath = `payment_slips/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('payment_slips')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('payment_slips')
        .getPublicUrl(filePath);

      // 3. Create order in database
      const { error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: profile.id,
            status: 'pending',
            payment_slip_url: publicUrl,
            email: email,
          },
        ]);

      if (orderError) throw orderError;

      // 4. Reset and refresh
      setSelectedFile(null);
      setShowPaymentModal(false);
      fetchOrders();
      alert('Subscription request submitted successfully! Please wait for admin approval.');

    } catch (error: any) {
      console.error('Error activating subscription:', error);
      alert('Failed to upload payment slip: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const activeSubscription = orders.find(o => o.status === 'active');
  const pendingSubscription = orders.find(o => o.status === 'pending');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="flex items-center text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"><CheckCircle2 size={14} className="mr-1" /> Active</span>;
      case 'pending':
        return <span className="flex items-center text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"><Clock size={14} className="mr-1" /> Pending</span>;
      case 'rejected':
        return <span className="flex items-center text-red-600 bg-red-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"><XCircle size={14} className="mr-1" /> Rejected</span>;
      default:
        return <span className="text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Expired</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900">Welcome, {profile?.username}</h1>
        <p className="text-zinc-500">Manage your subscription and view order history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Subscription Status Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Subscription</h2>
              <CreditCard className="text-emerald-500" />
            </div>
            
            <div className="mb-8">
              <p className="text-sm text-zinc-500 mb-1">Current Status</p>
              <div className="text-2xl font-bold">
                {activeSubscription ? 'Active Pro' : pendingSubscription ? 'Pending Approval' : 'No Active Plan'}
              </div>
              <div className="mt-2">
                {activeSubscription ? getStatusBadge('active') : pendingSubscription ? getStatusBadge('pending') : getStatusBadge('none')}
              </div>
            </div>

            {!activeSubscription && !pendingSubscription && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-md"
              >
                Activate Subscription
              </button>
            )}

            {(activeSubscription || pendingSubscription) && (
              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 text-sm text-zinc-600">
                {activeSubscription 
                  ? "You have full access to Google Veo 3 Pro features." 
                  : "Our team is currently reviewing your payment slip. This usually takes 1-2 hours."}
              </div>
            )}
          </div>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden">
            <div className="p-8 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="text-xl font-bold">Order History</h2>
              <History className="text-zinc-400" />
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-8 py-4">Order ID</th>
                    <th className="px-8 py-4">Date</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-10 text-center text-zinc-400">Loading orders...</td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-10 text-center text-zinc-400">No orders found.</td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-8 py-4 font-mono text-xs text-zinc-500">#{order.id.slice(0, 8)}</td>
                        <td className="px-8 py-4 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                        <td className="px-8 py-4">{getStatusBadge(order.status)}</td>
                        <td className="px-8 py-4 text-right font-bold">Rs. 500</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="p-8 border-b border-zinc-100 flex justify-between items-center">
              <h3 className="text-2xl font-bold">Activate Pro Plan</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-zinc-400 hover:text-zinc-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-8">
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 mb-8">
                <div className="flex items-center mb-4 text-emerald-700 font-bold">
                  <Landmark className="mr-2" size={20} />
                  Bank Payment Instructions
                </div>
                <div className="space-y-2 text-sm text-emerald-800">
                  <p><strong>Bank:</strong> People's Bank</p>
                  <p><strong>Account Name:</strong> NRS ALBECKET</p>
                  <p><strong>Account Number:</strong> 080 200 18 633 93 54</p>
                  <p><strong>Branch:</strong> Ratmalana</p>
                  <p className="mt-4 pt-4 border-t border-emerald-200">
                    Please transfer <strong>Rs. 500</strong> and upload a clear screenshot or photo of the payment slip below.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    placeholder="Enter your email"
                  />
                </div>

                <label className="block text-sm font-semibold text-zinc-700">Upload Payment Slip</label>
                <div className="relative border-2 border-dashed border-zinc-200 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors cursor-pointer group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center">
                    <Upload className="text-zinc-400 group-hover:text-emerald-500 mb-2" size={32} />
                    <span className="text-sm text-zinc-500">
                      {selectedFile ? selectedFile.name : 'Click or drag to upload image'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleActivateSubscription}
                  disabled={!selectedFile || !email || uploading}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : 'Submit Payment Slip'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
