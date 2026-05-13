import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../../api/axios';

export const AdminAnalytics: FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[500px]">
      <div className="w-16 h-16 border-4 border-[#E2B13C]/20 border-t-[#E2B13C] rounded-full animate-spin"></div>
    </div>
  );

  if (!data) return <div className="text-white/40 text-center">No Analytics Data Available</div>;

  const overview = data.overview;
  
  const trendData = data.trendData || [];
  const maxTrend = Math.max(...trendData.map((d: any) => d.count), 1);
  const maxRevenue = Math.max(...trendData.map((d: any) => d.revenue || 0), 1);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0f172a] p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-[#E2B13C]/50 transition-colors">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all"></div>
          <span className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest block mb-2">Today's Income</span>
          <h3 className="text-3xl font-serif italic text-emerald-400">${overview.todaysIncome.toLocaleString()}</h3>
          <p className="text-emerald-500/50 text-xs mt-2 font-bold font-mono">Live Tracker</p>
        </div>
        
        <div className="bg-[#0f172a] p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-[#E2B13C]/50 transition-colors">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all"></div>
          <span className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest block mb-2">Today's Bookings</span>
          <h3 className="text-3xl font-serif italic text-blue-400">{overview.todaysBookings}</h3>
          <p className="text-blue-500/50 text-xs mt-2 font-bold">{overview.availableRooms} rooms still available</p>
        </div>

        <div className="bg-[#0f172a] p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-[#E2B13C]/50 transition-colors">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#E2B13C]/10 rounded-full blur-xl group-hover:bg-[#E2B13C]/20 transition-all"></div>
          <span className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest block mb-2">Total Revenue</span>
          <h3 className="text-3xl font-serif italic text-[#E2B13C]">${overview.totalRevenue.toLocaleString()}</h3>
          <p className="text-[#E2B13C]/50 text-xs mt-2 font-bold">Lifetime earnings</p>
        </div>

        <div className="bg-[#0f172a] p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-[#E2B13C]/50 transition-colors">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all"></div>
          <span className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest block mb-2">Occupancy Rate</span>
          <h3 className="text-3xl font-serif italic text-purple-400">{overview.occupancyRate.toFixed(1)}%</h3>
          <p className="text-purple-500/50 text-xs mt-2 font-bold">Of {overview.totalRooms} total rooms</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0f172a] p-8 rounded-3xl border border-white/5">
          <h3 className="text-white font-bold mb-8 flex items-center justify-between">
            Booking & Revenue Trends
            <span className="text-xs font-normal text-[#E2B13C] bg-[#E2B13C]/10 border border-[#E2B13C]/20 px-3 py-1 rounded-full uppercase tracking-widest">Last 7 Days</span>
          </h3>
          <div className="h-[250px] flex items-end justify-between gap-4">
             {trendData.map((d: any, i: number) => (
                <div key={i} className="w-full flex flex-col items-center gap-2 group">
                  <div className="flex flex-col items-center opacity-0 group-hover:opacity-100 transition-all -translate-y-2 group-hover:translate-y-0">
                    <span className="text-[0.6rem] text-white/50 font-bold">${Math.floor(d.revenue || 0)}</span>
                    <span className="text-xs text-white font-bold">{d.count}</span>
                  </div>
                  <div className="flex items-end gap-1 w-full h-full">
                    {/* Booking Bar */}
                    <div className="w-1/2 bg-blue-500/20 rounded-t-md hover:bg-blue-500 transition-all" style={{ height: `${(d.count / maxTrend) * 100}%` }}></div>
                    {/* Revenue Bar */}
                    <div className="w-1/2 bg-[#E2B13C]/20 rounded-t-md hover:bg-[#E2B13C] transition-all" style={{ height: `${((d.revenue || 0) / maxRevenue) * 100}%` }}></div>
                  </div>
                  <span className="text-white/30 text-[0.6rem] uppercase tracking-widest font-black group-hover:text-[#E2B13C]">{d.day}</span>
                </div>
             ))}
          </div>
        </div>
        <div className="bg-[#0f172a] p-8 rounded-3xl border border-white/5">
          <h3 className="text-white font-bold mb-8">Service Demands</h3>
          <div className="space-y-6">
             {data.topServices.map((s: any, idx: number) => {
               const maxService = data.topServices[0]?.count || 1;
               const p = (s.count / maxService) * 100;
               return (
                 <div key={s.name}>
                   <div className="flex justify-between text-xs font-bold mb-2">
                     <span className="text-white/80">{s.name}</span>
                     <span className="text-[#E2B13C]">{s.count} requests</span>
                   </div>
                   <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                     <div className="h-full bg-gradient-to-r from-[#E2B13C] to-[#E2B13C]/40 rounded-full" style={{ width: `${p}%` }}></div>
                   </div>
                 </div>
               );
             })}
             {data.topServices.length === 0 && <span className="text-white/20 text-sm">No Service Data</span>}
          </div>
        </div>
      </div>

      {/* Top Users & Recent Bookings Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top VIP Users */}
        <div className="bg-[#0f172a] rounded-3xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5">
             <h3 className="text-white font-bold">Top Revenue Generating Users (VIPs)</h3>
             <p className="text-[0.65rem] text-[#E2B13C] uppercase tracking-widest font-black mt-1">Direct messaging available via chat</p>
          </div>
          <div className="p-2">
            {data.topRevenueUsers.map((u: any, i: number) => (
              <div key={u.id} className="flex items-center justify-between p-4 hover:bg-white/5 rounded-2xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#E2B13C]/10 text-[#E2B13C] flex items-center justify-center font-black">
                    #{i + 1}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{u.name}</h4>
                    <p className="text-[0.65rem] font-mono text-white/40">{u.email}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <span className="block text-[#E2B13C] font-serif italic text-lg">${u.revenue.toLocaleString()}</span>
                </div>
              </div>
            ))}
            {data.topRevenueUsers.length === 0 && <div className="p-6 text-center text-white/30">No VIPs yet</div>}
          </div>
        </div>

        {/* Live Recent Bookings */}
        <div className="bg-[#0f172a] rounded-3xl border border-white/5 overflow-hidden">
           <div className="p-6 border-b border-white/5 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]"></span>
                <h3 className="text-white font-bold">Live Bookings Feed</h3>
             </div>
             <span className="text-[0.6rem] bg-white/5 px-3 py-1 rounded-full uppercase tracking-widest text-white/40">Real-time</span>
          </div>
          <div className="p-2 h-[350px] overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
            {data.recentBookings.map((b: any) => (
              <div key={b.id} className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-2xl transition-colors">
                 <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#022c22] to-[#011a14] border border-white/10 flex items-center justify-center flex-shrink-0 text-xl shadow-inner">
                    🛏️
                 </div>
                 <div className="flex-grow">
                    <h4 className="text-sm font-bold text-white">Room {b.room?.roomNumber} <span className="text-[#E2B13C] text-[0.65rem] uppercase tracking-widest ml-2">({b.room?.category} Suite)</span></h4>
                    <p className="text-xs text-white/50 mb-1.5 flex items-center gap-2">
                       Reserved by <span className="text-white font-bold">{b.user.full_name}</span>
                    </p>
                    <div className="flex gap-2">
                       <span className={`text-[0.55rem] uppercase tracking-widest px-2 py-0.5 rounded font-black ${b.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
                         {b.status}
                       </span>
                       <span className="text-[0.55rem] text-white/30 px-2 py-0.5 font-mono">{new Date(b.createdAt).toLocaleString()}</span>
                    </div>
                 </div>
              </div>
            ))}
            {data.recentBookings.length === 0 && <div className="p-6 text-center text-white/30">No recent bookings</div>}
          </div>
        </div>
      </div>
    </div>
  );
};
