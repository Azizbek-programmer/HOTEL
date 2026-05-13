import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import bookingService from '../../services/booking.service';
import roomService from '../../services/room.service';
import reviewService from '../../services/review.service';
import { StaffManagement } from './StaffManagement';
import { StaffDetail } from './StaffDetail';
import { AdminRoomsManagement } from './AdminRoomsManagement';
import { AdminAnalytics } from './AdminAnalytics';
import { AdminUsersManagement } from './AdminUsersManagement';
import { AdminBookingsManagement } from './AdminBookingsManagement';
import { AdminReviewsManagement } from './AdminReviewsManagement';
import { AdminFoodsManagement } from './AdminFoodsManagement';
import { PersonalProfile } from '../../components/PersonalProfile';
import { LiveChat } from '../../components/LiveChat';

const AdminDashboard: FC = () => {
  const navigate = useNavigate();
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [user] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : { full_name: 'Administrator', role: 'ADMIN' };
  });

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout failed but proceeding to login:', err);
    } finally {
      navigate('/login');
    }
  };

  const navItems = [
    { label: 'Overview', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
    { label: 'Hotels', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { label: 'Rooms', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { label: 'Bookings', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { label: 'Foods', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z' },
    { label: 'Xodimlar', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 01-9-3.812' },
    { label: 'Foydalanuvchilar', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { label: 'Sharhlar', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
    { label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' }
  ];

  const [activeTab, setActiveTab] = useState('Overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [statsData, setStatsData] = useState({
    totalRevenue: 0,
    activeBookings: 0,
    totalRooms: 0,
    occupancyRate: '0%',
    totalReviews: 0,
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [systemStatus, setSystemStatus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (activeTab !== 'Overview') return;
      try {
        setLoading(true);
        const [analyticsRes] = await Promise.all([
          api.get('/analytics/dashboard')
        ]);

        const data = analyticsRes.data;
        const overview = data.overview || {};

        setStatsData({
          totalRevenue: overview.totalRevenue || 0,
          activeBookings: overview.totalActiveBookings || overview.todaysBookings || 0, 
          totalRooms: overview.totalRooms || 0,
          occupancyRate: overview.occupancyRate ? `${overview.occupancyRate.toFixed(1)}%` : '0%',
          totalReviews: overview.totalReviews || 0 
        });

        setRecentBookings(data.recentBookings || []);
        setSystemStatus(data.systemStatus || []);

      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [activeTab]);

  useEffect(() => {
    const handleOpenLiveChat = () => setIsChatOpen(true);
    window.addEventListener('openLiveChat', handleOpenLiveChat);
    return () => window.removeEventListener('openLiveChat', handleOpenLiveChat);
  }, []);

  const stats = [
    { label: 'Total Revenue', value: `$${statsData.totalRevenue.toLocaleString()}`, change: 'Real-time', color: 'text-emerald-400' },
    { label: 'Active Bookings', value: statsData.activeBookings.toString(), change: 'Real-time', color: 'text-emerald-400' },
    { label: 'Occupancy Rate', value: statsData.occupancyRate, change: `${statsData.totalRooms} Rooms`, color: 'text-rose-400' },
    { label: 'Total Reviews', value: statsData.totalReviews.toString(), change: 'Real-time', color: 'text-emerald-400' },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-white flex font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-[40] md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`w-72 bg-[#0f172a] border-r border-white/5 flex flex-col p-8 fixed h-full z-[50] transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="flex items-center gap-4 mb-16">
          <div className="w-10 h-10 border-2 border-emerald-500 rounded-lg flex items-center justify-center">
            <span className="text-emerald-500 font-serif italic text-xl font-bold">L</span>
          </div>
          <h1 className="text-lg tracking-[4px] font-black uppercase">
            Luxe<span className="text-emerald-500">Admin</span>
          </h1>
          <button className="ml-auto md:hidden text-white/50" onClick={() => setIsSidebarOpen(false)}>✕</button>
        </div>

        <nav className="flex-grow space-y-2">
          {navItems.map((item) => (
            <button 
              key={item.label} 
              onClick={() => { setActiveTab(item.label); setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${activeTab === item.label ? 'bg-emerald-500/10 text-emerald-500' : 'text-white/50 hover:bg-white/5 hover:text-white'}`}
            >
              <svg className={`w-5 h-5 ${activeTab === item.label ? 'text-emerald-500' : 'group-hover:text-emerald-500'} transition-colors`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
              </svg>
              <span className="text-[0.8rem] font-bold uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-white/5">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-rose-500/10 text-rose-400 transition-all font-bold uppercase tracking-widest text-[0.8rem]"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow md:ml-72 ml-0 p-4 sm:p-8 md:p-12 w-full overflow-hidden">
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 md:mb-16 gap-6 sm:gap-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-1 sm:mb-2 text-wrap">Systems Overview</h2>
              <p className="text-white/40 text-xs sm:text-sm">Welcome back, {user.full_name}.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 self-end sm:self-auto">
            <button 
              onClick={() => setIsChatOpen(true)}
              className="w-10 h-10 sm:w-12 sm:h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all relative shrink-0"
            >
              <svg className={`w-5 h-5 transition-colors ${unreadCount > 0 ? 'text-[#E2B13C]' : 'text-white/60'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-[3px] border-[#020617] flex items-center justify-center text-[0.6rem] font-black text-white shadow-[0_0_10px_rgba(244,63,94,0.8)]">
                  {unreadCount}
                </span>
              )}
            </button>
            <div className="h-10 w-[1px] bg-white/10 mx-2"></div>
            <button 
              onClick={() => setActiveTab('My Profile')}
              className="flex items-center gap-2 sm:gap-4 hover:bg-white/5 p-2 rounded-xl transition-colors cursor-pointer text-left"
            >
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-white group-hover:text-emerald-500 transition-colors">{user.full_name}</p>
                <p className="text-[0.6rem] text-emerald-500 font-black uppercase tracking-widest">{user.role}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-500/20 rounded-xl border border-emerald-500/20 flex items-center justify-center shrink-0">
                <span className="text-emerald-500 font-bold">{(user.full_name || 'A').charAt(0)}</span>
              </div>
            </button>
          </div>
        </header>

        {/* Conditionally render content */}
        {activeTab === 'Overview' && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-12">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-[#0f172a] border border-white/5 p-8 rounded-3xl hover:border-white/10 transition-all group">
                  <p className="text-white/40 text-[0.7rem] font-bold uppercase tracking-[2px] mb-4">{stat.label}</p>
                  <div className="flex items-end justify-between">
                    <h3 className="text-4xl font-black">{stat.value}</h3>
                    <span className={`text-[0.75rem] font-bold ${stat.color}`}>{stat.change}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts / Table Placeholder */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 overflow-hidden">
              <div className="xl:col-span-2 bg-[#0f172a] border border-white/5 rounded-3xl p-6 sm:p-10 min-h-[400px]">
                <div className="flex justify-between items-center mb-8 sm:mb-10">
                  <h4 className="text-lg font-bold">Recent Bookings</h4>
                  <button className="text-[0.7rem] font-bold text-emerald-500 uppercase tracking-widest">View All</button>
                </div>
                <div className="space-y-6">
                  {loading ? (
                    <div className="text-white/40 text-sm">Gathering live system data...</div>
                  ) : recentBookings.length > 0 ? (
                    recentBookings.map((b) => (
                      <div key={b.id} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-[#E2B13C]">
                            {b.room?.roomNumber || '—'}
                          </div>
                          <div>
                            <p className="text-sm font-bold">{b.room?.category || 'Suite'} Edition</p>
                            <p className="text-xs text-white/30">Guest: {b.user?.full_name || 'System User'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold">${b.totalPrice?.toLocaleString() || '0'}</p>
                          <p className={`text-[0.6rem] font-black uppercase tracking-widest ${b.status === 'confirmed' ? 'text-emerald-500' : b.status === 'cancelled' ? 'text-rose-500' : 'text-amber-500'}`}>
                            {b.status}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-white/40 text-sm">No recent bookings found.</div>
                  )}
                </div>
              </div>
              <div className="bg-[#0f172a] border border-white/5 rounded-3xl p-6 sm:p-10">
                <h4 className="text-lg font-bold mb-8 sm:mb-10">System Status</h4>
                <div className="hidden bg-emerald-500 bg-amber-500 bg-rose-500"></div>
                <div className="space-y-8">
                  {systemStatus.length > 0 ? systemStatus.map((sys) => (
                    <div key={sys.label} className="flex items-center justify-between">
                      <span className="text-sm text-white/60">{sys.label}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[0.65rem] font-bold uppercase tracking-widest text-white/40">{sys.note}</span>
                        <span className="text-[0.65rem] font-bold uppercase tracking-widest">{sys.status}</span>
                        <div className={`w-2 h-2 rounded-full ${sys.color} shadow-[0_0_10px_currentColor]`}></div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-white/40 text-sm">Loading system status...</div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Dynamic Tabs */}
        {activeTab === 'Rooms' && <AdminRoomsManagement />}
        {activeTab === 'Bookings' && <AdminBookingsManagement />}
        {activeTab === 'Foods' && <AdminFoodsManagement />}
        {activeTab === 'Xodimlar' && (
          selectedStaffId ? (
            <StaffDetail staffId={selectedStaffId} onBack={() => setSelectedStaffId(null)} />
          ) : (
            <StaffManagement onSelectStaff={(id) => setSelectedStaffId(id)} />
          )
        )}
        {activeTab === 'Foydalanuvchilar' && <AdminUsersManagement />}
        {activeTab === 'Sharhlar' && <AdminReviewsManagement />}
        {activeTab === 'Analytics' && <AdminAnalytics />}
        {activeTab === 'My Profile' && <PersonalProfile />}
        
        {/* Placeholder for others */}
        {activeTab !== 'Overview' && activeTab !== 'Rooms' && activeTab !== 'Bookings' && activeTab !== 'Foods' && activeTab !== 'Xodimlar' && activeTab !== 'Foydalanuvchilar' && activeTab !== 'Sharhlar' && activeTab !== 'Analytics' && activeTab !== 'My Profile' && (
          <div className="flex items-center justify-center p-20 text-white/40 border border-white/5 border-dashed rounded-3xl mt-8">
            <p className="font-bold text-xl uppercase tracking-widest">{activeTab} MODULE UNDER CONSTRUCTION</p>
          </div>
        )}
      </main>

      {/* Premium Custom Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 transition-all animate-fadeIn">
          <div className="bg-[#0f172a] border border-rose-500/30 rounded-3xl p-8 max-w-sm w-full shadow-[0_0_50px_rgba(244,63,94,0.15)] relative scale-100 transition-transform transform">
            <div className="w-20 h-20 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            </div>
            <h3 className="text-2xl font-black text-center text-white mb-2">Secure Sign Out</h3>
            <p className="text-white/50 text-center text-[0.8rem] mb-8 leading-relaxed">You are about to end this secure administrative session. Are you sure you want to proceed?</p>
            <div className="flex gap-4">
              <button onClick={() => setShowLogoutModal(false)} className="flex-1 py-4 border border-white/10 text-white rounded-[1rem] uppercase tracking-[2px] text-[0.7rem] font-black hover:border-white/30 hover:bg-white/5 transition-all">Cancel</button>
              <button onClick={confirmLogout} className="flex-1 py-4 bg-rose-500 text-white rounded-[1rem] uppercase tracking-[2px] text-[0.7rem] font-black hover:bg-rose-400 transition-all shadow-[0_0_20px_rgba(244,63,94,0.4)]">Sign Out</button>
            </div>
          </div>
        </div>
      )}

      {/* Global LiveChat Panel */}
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />

    </div>
  );
};

export default AdminDashboard;
