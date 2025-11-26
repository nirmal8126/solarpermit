'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Order {
  id: string;
  order_type: string;
  amount: number;
  status: string;
  created_at: string;
  company: {
    id: string;
    name: string;
  };
  project: {
    id: string;
    name: string;
  } | null;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-200 border-yellow-400',
  processing: 'bg-blue-500/20 text-blue-200 border-blue-400',
  completed: 'bg-green-500/20 text-green-200 border-green-400',
  cancelled: 'bg-red-500/20 text-red-200 border-red-400',
};

export default function SuperadminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    const checkAccessAndFetchOrders = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (profile?.role !== 'superadmin') {
          router.push('/dashboard');
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);

        const response = await fetch(`/api/superadmin/orders?${params}`, {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch orders');
        const data = await response.json();
        setOrders(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkAccessAndFetchOrders();
  }, [router, statusFilter]);

  const totalRevenue = orders.reduce((sum, order) => sum + (order.amount || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-gray-900 to-black">
      {/* Header */}
      <div className="backdrop-blur-md bg-white/10 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Link href="/superadmin" className="text-red-400 hover:text-red-300 text-sm mb-2 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
            Orders Management
          </h1>
          <p className="text-red-200 mt-1">Track all orders and revenue</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Revenue Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Total Orders</p>
            <p className="text-4xl font-bold text-white mt-2">{orders.length}</p>
          </div>
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Total Revenue</p>
            <p className="text-4xl font-bold text-white mt-2">${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Completed Orders</p>
            <p className="text-4xl font-bold text-white mt-2">{orders.filter(o => o.status === 'completed').length}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-400/50 rounded-lg text-white cursor-pointer hover:border-red-400 transition-colors"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-400 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Orders Table */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Order Type</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Company</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Project</th>
                  <th className="px-6 py-4 text-right text-red-200 font-semibold">Amount</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-white font-medium capitalize">{order.order_type}</td>
                    <td className="px-6 py-4 text-gray-300">{order.company.name}</td>
                    <td className="px-6 py-4 text-gray-300">
                      {order.project?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-green-400 font-semibold">
                        ${(order.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_COLORS[order.status] || STATUS_COLORS.pending}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300 text-sm">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {orders.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-400">
              No orders found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
