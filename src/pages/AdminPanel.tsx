import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, Order } from '../types';
import { Users, CreditCard, Clock, CheckCircle2, XCircle, Eye, Search } from 'lucide-react';

export default function AdminPanel() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingOrders: 0,
    activeSubscriptions: 0,
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'users'>('orders');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Stats
      const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: pendingCount } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending');
      const { count: activeCount } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'active');

      setStats({
        totalUsers: userCount || 0,
        pendingOrders: pendingCount || 0,
        activeSubscriptions: activeCount || 0,
      });

      // Fetch Orders with Usernames
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id (username)
        `)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;
      
      const formattedOrders = ordersData.map(o => ({
        ...o,
        username: (o.profiles as any)?.username
      }));
      setOrders(formattedOrders);

      // Fetch Users
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;
      setUsers(usersData);

    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: 'active' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;
      
      setSelectedOrder(null);
      fetchData();
      alert(`Order ${status === 'active' ? 'approved' : 'rejected'} successfully.`);
    } catch (error: any) {
      alert('Error updating status: ' + error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="flex items-center text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"><CheckCircle2 size={14} className="mr-1" /> Active</span>;
      case 'pending':
        return <span className="flex items-center text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"><Clock size={14} className="mr-1" /> Pending</span>;
      case 'rejected':
        return <span className="flex items-center text-red-600 bg-red-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"><XCircle size={14} className="mr-1" /> Rejected</span>;
      default:
        return <span className="text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Unknown</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900">Admin Dashboard</h1>
        <p className="text-zinc-500">Manage users, orders, and subscriptions.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: 'Total Users', value: stats.totalUsers, icon: <Users size={24} />, color: 'bg-blue-500' },
          { label: 'Pending Orders', value: stats.pendingOrders, icon: <Clock size={24} />, color: 'bg-amber-500' },
          { label: 'Active Subscriptions', value: stats.activeSubscriptions, icon: <CheckCircle2 size={24} />, color: 'bg-emerald-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm flex items-center">
            <div className={`${stat.color} text-white p-4 rounded-2xl mr-6`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm text-zinc-500 font-medium">{stat.label}</p>
              <p className="text-3xl font-bold text-zinc-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-3 rounded-2xl font-bold transition-all ${activeTab === 'orders' ? 'bg-zinc-900 text-white shadow-lg' : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'}`}
        >
          Orders Management
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 rounded-2xl font-bold transition-all ${activeTab === 'users' ? 'bg-zinc-900 text-white shadow-lg' : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'}`}
        >
          Users List
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden">
        {activeTab === 'orders' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-8 py-4">User</th>
                  <th className="px-8 py-4">Email</th>
                  <th className="px-8 py-4">Date</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4">Slip</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {loading ? (
                  <tr><td colSpan={5} className="px-8 py-10 text-center text-zinc-400">Loading orders...</td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={5} className="px-8 py-10 text-center text-zinc-400">No orders found.</td></tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-8 py-4">
                        <div className="font-bold text-zinc-900">{order.username}</div>
                        <div className="text-xs text-zinc-400 font-mono">#{order.id.slice(0, 8)}</div>
                      </td>
                      <td className="px-8 py-4 text-sm text-zinc-600">{order.email}</td>
                      <td className="px-8 py-4 text-sm text-zinc-600">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="px-8 py-4">{getStatusBadge(order.status)}</td>
                      <td className="px-8 py-4">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center text-sm"
                        >
                          <Eye size={16} className="mr-1" /> View Slip
                        </button>
                      </td>
                      <td className="px-8 py-4 text-right">
                        {order.status === 'pending' && (
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'active')}
                              className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'rejected')}
                              className="bg-red-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-red-700 transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {order.status !== 'pending' && (
                          <span className="text-zinc-400 text-xs font-medium italic">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-8 py-4">Username</th>
                  <th className="px-8 py-4">Role</th>
                  <th className="px-8 py-4">Joined Date</th>
                  <th className="px-8 py-4">User ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {loading ? (
                  <tr><td colSpan={4} className="px-8 py-10 text-center text-zinc-400">Loading users...</td></tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-8 py-4 font-bold text-zinc-900">{user.username}</td>
                      <td className="px-8 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-zinc-100 text-zinc-600'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-4 text-sm text-zinc-600">{new Date(user.created_at).toLocaleDateString()}</td>
                      <td className="px-8 py-4 font-mono text-xs text-zinc-400">{user.id}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slip Viewer Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/80 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden">
            <div className="p-8 border-b border-zinc-100 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold">Payment Slip</h3>
                <p className="text-zinc-500 text-sm">User: {selectedOrder.username} ({selectedOrder.email})</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-zinc-400 hover:text-zinc-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-8 flex flex-col items-center">
              <div className="w-full bg-zinc-100 rounded-2xl overflow-hidden mb-8 flex items-center justify-center min-h-[300px]">
                <img
                  src={selectedOrder.payment_slip_url}
                  alt="Payment Slip"
                  className="max-w-full max-h-[500px] object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {selectedOrder.status === 'pending' && (
                <div className="flex space-x-4 w-full">
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'active')}
                    className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-md"
                  >
                    Approve Order
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'rejected')}
                    className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-bold hover:bg-red-700 transition-all shadow-md"
                  >
                    Reject Order
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
