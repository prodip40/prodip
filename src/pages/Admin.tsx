import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { LayoutDashboard, Users, Train, Ticket, History, ShieldCheck, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Admin() {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    totalUsers: 0,
    blockchainLogs: 0
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAdminData() {
      if (!isAdmin) return;

      const bookingsSnap = await getDocs(collection(db, 'bookings'));
      const usersSnap = await getDocs(collection(db, 'users'));
      const logsSnap = await getDocs(collection(db, 'blockchain_logs'));

      const bookings = bookingsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const totalRevenue = bookings.reduce((acc, b: any) => acc + (b.status === 'confirmed' ? b.totalAmount : 0), 0);

      setStats({
        totalBookings: bookingsSnap.size,
        totalRevenue,
        totalUsers: usersSnap.size,
        blockchainLogs: logsSnap.size
      });

      setRecentBookings(bookings.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5));
      setLogs(logsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10));
      setLoading(false);
    }

    fetchAdminData();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="py-20 text-center space-y-4">
        <ShieldCheck className="w-16 h-16 text-red-400 mx-auto" />
        <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
        <p className="text-gray-500">You do not have administrative privileges to view this dashboard.</p>
      </div>
    );
  }

  if (loading) return <div className="py-20 text-center">Loading dashboard...</div>;

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
          <p className="text-gray-500">Real-time monitoring of railway operations and blockchain ledger.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-xl text-sm font-bold">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          System Live
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`৳${stats.totalRevenue}`} icon={<ArrowUpRight className="w-5 h-5" />} color="emerald" />
        <StatCard title="Active Bookings" value={stats.totalBookings} icon={<Ticket className="w-5 h-5" />} color="blue" />
        <StatCard title="Registered Users" value={stats.totalUsers} icon={<Users className="w-5 h-5" />} color="purple" />
        <StatCard title="Blockchain Events" value={stats.blockchainLogs} icon={<ShieldCheck className="w-5 h-5" />} color="gray" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Bookings */}
        <div className="lg:col-span-7 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-600" /> Recent Bookings
          </h3>
          <div className="space-y-4">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Train className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{booking.passengerName}</p>
                    <p className="text-xs text-gray-500">{booking.trainName} • {booking.seatNumbers.join(', ')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600">৳{booking.totalAmount}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-bold">{format(new Date(booking.createdAt), 'HH:mm')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Blockchain Audit Log */}
        <div className="lg:col-span-5 bg-gray-900 p-8 rounded-[2.5rem] shadow-xl text-white">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Blockchain Ledger
          </h3>
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-2">
                <div className="flex justify-between items-center">
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest",
                    log.type === 'ISSUE' ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                  )}>
                    {log.type}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">Block #{log.blockNumber}</span>
                </div>
                <p className="text-xs font-mono text-gray-400 truncate">{log.hash}</p>
                <p className="text-[10px] text-gray-600 text-right uppercase tracking-tighter">
                  {format(new Date(log.timestamp), 'HH:mm:ss, MMM dd')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  const colors: any = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    gray: "bg-gray-50 text-gray-600 border-gray-100"
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", colors[color])}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}
