import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import api from '../../api/axios';
import type { FC } from 'react';
import { LiveChat } from '../../components/LiveChat';
import { ProfileDining } from './ProfileDining';

const Profile: FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: 'Loading...',
    email: '',
    memberSince: '',
    loyaltyPoints: '0',
    bookingsCount: 0,
    initials: '',
    guestId: ''
  });

  useEffect(() => {
    setIsLoaded(true);
    const fetchProfile = async () => {
      try {
        const [userRes, bookingsRes] = await Promise.all([
          api.get('/users/me'),
          api.get('/bookings/my').catch(() => ({ data: [] }))
        ]);
        
        const data = userRes.data;
        const bookings = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];

        setUser({
          name: data.full_name || 'Guest',
          email: data.email || 'No email',
          memberSince: new Date(data.created_at || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          loyaltyPoints: '1,250',
          bookingsCount: bookings.length,
          initials: (data.full_name?.charAt(0) || 'G').toUpperCase(),
          guestId: data.guestId || '----'
        });
      } catch (err) {
        console.error('Failed to load profile', err);
        setUser(prev => ({ ...prev, name: 'Guest', guestId: '----' }));
      }
    };
    fetchProfile();
  }, []);

  // Kichik animatsiya uchun
  const [isLoaded, setIsLoaded] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'OVERVIEW'>('OVERVIEW');


  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    try {
      await authService.logout();
    } catch (err) { }
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#021f18] text-white font-sans selection:bg-[#E2B13C] selection:text-[#021f18] pb-24 lg:pb-12">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-[#E2B13C]/5 rounded-full blur-[100px] opacity-70"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] bg-[#033a2d]/40 rounded-full blur-[100px] opacity-70"></div>
      </div>

      {/* Main Content Container */}
      <div className={`relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 sm:pt-20 transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 sm:mb-16 gap-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-white/50 hover:text-[#E2B13C] transition-colors group px-4 py-2 bg-white/5 rounded-full backdrop-blur-md"
          >
            <span className="text-lg group-hover:-translate-x-1 transition-transform">←</span>
            <span className="text-[0.65rem] font-black uppercase tracking-[3px]">Home</span>
          </button>

          <div className="flex items-center gap-4 w-full sm:w-auto justify-end sm:justify-start">
            <h1 className="text-3xl sm:text-4xl tracking-[4px] font-black uppercase text-[#E2B13C]">
              Profile
            </h1>
            
            <button 
              onClick={() => setIsChatOpen(true)}
              className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all relative ml-4"
            >
              <svg className={`w-5 h-5 transition-colors ${unreadCount > 0 ? 'text-[#E2B13C]' : 'text-white/60'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-[3px] border-[#021f18] flex items-center justify-center text-[0.6rem] font-black text-white animate-bounce shadow-[0_0_15px_rgba(244,63,94,0.6)]">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          {/* Left Column - User Card */}
          <div className="w-full lg:w-[380px] flex-shrink-0 flex flex-col gap-6">
            <div className="bg-[#022c22]/80 backdrop-blur-2xl border border-white/5 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#E2B13C]/20 to-transparent opacity-50"></div>

              <div className="relative z-10 flex flex-col items-center">
                <div className="w-28 h-28 sm:w-32 sm:h-32 bg-gradient-to-br from-[#E2B13C] to-[#a37f22] rounded-full mb-6 flex items-center justify-center shadow-lg border-[6px] border-[#021f18] group-hover:scale-105 transition-transform duration-500">
                  <span className="text-[#021f18] text-4xl sm:text-5xl font-black italic">{user.initials}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold mb-1 tracking-wide text-center truncate max-w-[90%]" title={user.name}>{user.name}</h3>
                <p className="text-[#E2B13C] text-[0.7rem] font-black uppercase tracking-widest mb-4 text-center bg-white/5 px-4 py-1.5 rounded-full truncate max-w-[90%]" title={user.email}>{user.email}</p>

                <div className="bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 mb-8 shadow-inner flex items-center justify-center">
                  <span className="text-white/40 text-[0.6rem] uppercase tracking-widest font-black mr-2">GUEST ID:</span>
                  <span className="text-[#E2B13C] font-mono text-lg font-bold tracking-[4px]">{user.guestId}</span>
                </div>

                <div className="w-full grid grid-cols-2 gap-4">
                  <div className="bg-black/20 p-5 rounded-2xl border border-white/5 text-center flex flex-col items-center justify-center hover:bg-black/30 transition-colors">
                    <span className="text-[#E2B13C] text-2xl font-black mb-1">XP</span>
                    <span className="text-white/40 text-[0.6rem] font-bold uppercase tracking-widest">Status</span>
                  </div>
                  <div className="bg-black/20 p-5 rounded-2xl border border-white/5 text-center flex flex-col items-center justify-center hover:bg-black/30 transition-colors">
                    <span className="text-white text-xl sm:text-2xl font-black mb-1">{user.bookingsCount}</span>
                    <span className="text-white/40 text-[0.6rem] font-bold uppercase tracking-widest">Bookings</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-5 bg-rose-500/10 border border-rose-500/20 rounded-[1.5rem] text-rose-400 font-bold uppercase tracking-[3px] text-[0.7rem] hover:bg-rose-500 hover:text-white transition-all shadow-lg shadow-rose-500/5 flex justify-center items-center gap-3"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              Sign Out Securely
            </button>
          </div>

          {/* Right Column - Details and Actions */}
          <div className="w-full flex-grow flex flex-col gap-6 lg:gap-8">


                {/* Action Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div
                    onClick={() => navigate('/foods')}
                    className="bg-gradient-to-br from-[#E2B13C] to-[#a37f22] p-6 sm:p-8 rounded-[2rem] cursor-pointer hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(226,177,60,0.3)] transition-all flex flex-col justify-between min-h-[160px] group"
                  >
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6 text-[#021f18] group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </div>
                    <div>
                      <h5 className="text-[#021f18] text-xl font-black mb-1">Dining & Wellness</h5>
                      <p className="text-[#021f18]/70 text-xs font-medium">Order food to your room automatically.</p>
                    </div>
                  </div>

              <div className="bg-[#022c22]/80 backdrop-blur-xl border border-white/5 p-6 sm:p-8 rounded-[2rem] cursor-pointer hover:-translate-y-1 hover:bg-[#033a2d]/80 transition-all flex flex-col justify-between min-h-[160px] group">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 text-[#E2B13C] group-hover:bg-[#E2B13C] group-hover:text-[#021f18] transition-all">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <div>
                  <h5 className="text-white text-xl font-bold mb-1">Settings</h5>
                  <p className="text-white/40 text-xs font-medium">Update profile data.</p>
                </div>
              </div>

              <div
                onClick={() => setIsChatOpen(true)}
                className="bg-[#022c22]/80 backdrop-blur-xl border border-white/5 p-6 sm:p-8 rounded-[2rem] cursor-pointer hover:-translate-y-1 hover:bg-[#033a2d]/80 transition-all flex flex-col justify-between min-h-[160px] group sm:col-span-2"
              >
                <div className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 transition-all relative ${unreadCount > 0 ? 'text-amber-400 group-hover:bg-amber-400' : 'text-[#E2B13C] group-hover:bg-[#E2B13C]'} group-hover:text-[#021f18]`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                  {unreadCount > 0 ? (
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 rounded-full border-[3px] border-[#021f18] animate-bounce flex items-center justify-center text-[0.6rem] font-black text-white shadow-[0_0_15px_rgba(244,63,94,0.6)]">
                      {unreadCount}
                    </span>
                  ) : (
                    <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#021f18] animate-pulse"></span>
                  )}
                </div>
                <div>
                  <h5 className="text-white text-xl font-bold mb-1">Support & Help</h5>
                  {unreadCount > 0 ? (
                    <p className="text-rose-400 text-xs font-black uppercase tracking-widest">You have {unreadCount} new message{unreadCount !== 1 ? 's' : ''}!</p>
                  ) : (
                    <p className="text-white/40 text-xs font-medium">Chat directly with Hotel Staff or Admins.</p>
                  )}
                </div>
              </div>
            </div>

            {/* General Info Card */}
            <div className="bg-[#022c22]/80 backdrop-blur-xl border border-white/5 p-6 sm:p-10 rounded-[2rem] flex-grow shadow-xl">
              <h4 className="flex items-center gap-3 text-[#E2B13C] text-[0.7rem] font-black uppercase tracking-[4px] mb-8 pb-4 border-b border-white/5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Personal Details
              </h4>

              <div className="flex flex-col gap-6">
                {[
                  { label: 'Full Name', value: user.name, icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
                  { label: 'Email', value: user.email, icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
                  { label: 'Member Since', value: user.memberSince, icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between group p-4 bg-black/10 rounded-2xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                    <div className="flex items-center gap-4 mb-3 sm:mb-0">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#E2B13C]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} /></svg>
                      </div>
                      <span className="text-white/40 text-[0.65rem] font-black uppercase tracking-widest">{item.label}</span>
                    </div>
                    <span className="text-white text-md sm:text-lg font-bold sm:text-right ml-14 sm:ml-0">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>



          </div>
        </div>
      </div>

      {/* Premium Custom Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 transition-all animate-fadeIn">
          <div className="bg-[#022c22] border border-rose-500/30 rounded-3xl p-8 max-w-sm w-full shadow-[0_0_50px_rgba(244,63,94,0.15)] relative scale-100 transition-transform transform">
            <div className="w-20 h-20 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </div>
            <h3 className="text-2xl font-black text-center text-white mb-2">Secure Sign Out</h3>
            <p className="text-white/50 text-center text-[0.8rem] mb-8 leading-relaxed">You are about to end this secure session. Are you sure you want to proceed?</p>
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

export default Profile;
