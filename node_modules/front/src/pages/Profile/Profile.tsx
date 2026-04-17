import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import type { FC } from 'react';

const Profile: FC = () => {
  const navigate = useNavigate();
  // In a real app, we would fetch user data from the backend
  const [user] = useState({
    name: 'Premium Guest',
    email: 'guest@hotel-luxe.com',
    memberSince: '2026',
    loyaltyPoints: '1,250'
  });

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#022c22] font-sans text-white selection:bg-[#E2B13C] selection:text-[#022c22]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#E2B13C]/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-[5%] py-20">
        {/* Header Navigation */}
        <div className="flex justify-between items-center mb-20 animate-fadeInUp">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-4 text-white/50 hover:text-[#E2B13C] transition-colors group"
          >
            <span className="text-xl group-hover:-translate-x-2 transition-transform">←</span>
            <span className="text-[0.7rem] font-black uppercase tracking-[4px]">Back to Hotel</span>
          </button>
          <div className="h-[1px] flex-grow mx-10 bg-white/10 hidden md:block"></div>
          <h1 className="text-2xl tracking-[6px] font-black uppercase whitespace-nowrap">
            My <span className="text-[#E2B13C]">Account</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* User Sidebar */}
          <div className="lg:col-span-4 space-y-8 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <div className="bg-white/5 border border-white/10 p-12 rounded-3xl backdrop-blur-md text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-[#E2B13C] to-[#b48a04] rounded-full mx-auto mb-8 flex items-center justify-center shadow-2xl border-4 border-white/10">
                 <span className="text-[#022c22] text-4xl font-black italic">PG</span>
              </div>
              <h3 className="text-2xl font-black mb-2">{user.name}</h3>
              <p className="text-white/40 text-[0.8rem] font-bold uppercase tracking-widest mb-8">{user.email}</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#022c22] p-6 rounded-2xl border border-white/5">
                  <span className="block text-[#E2B13C] text-xl font-black mb-1">XP</span>
                  <span className="block text-white/40 text-[0.55rem] font-black uppercase tracking-widest leading-none">Status</span>
                </div>
                <div className="bg-[#022c22] p-6 rounded-2xl border border-white/5">
                  <span className="block text-white text-xl font-black mb-1">{user.loyaltyPoints}</span>
                  <span className="block text-white/40 text-[0.55rem] font-black uppercase tracking-widest leading-none">Points</span>
                </div>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="w-full py-6 bg-white/5 border border-white/10 rounded-2xl text-red-400 font-bold uppercase tracking-[4px] text-[0.7rem] hover:bg-red-400/10 hover:border-red-400/20 transition-all"
            >
              Sign Out Securely
            </button>
          </div>

          {/* Account Content */}
          <div className="lg:col-span-8 space-y-8 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
            <div className="bg-white/5 border border-white/10 p-12 rounded-3xl backdrop-blur-md">
              <h4 className="text-[#E2B13C] text-[0.7rem] font-black uppercase tracking-[6px] mb-10">Account Settings</h4>
              
              <div className="space-y-10">
                 {[
                   { label: 'Full Name', value: 'Premium Guest' },
                   { label: 'Email Address', value: 'guest@hotel-luxe.com' },
                   { label: 'Phone Number', value: '+1 (555) 000-0000' },
                   { label: 'Member Since', value: 'December 2026' },
                 ].map((item, idx) => (
                   <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between group cursor-pointer border-b border-white/5 pb-8 last:border-0 hover:border-[#E2B13C]/20 transition-all">
                      <span className="text-white/40 text-[0.65rem] font-black uppercase tracking-widest mb-2 md:mb-0">{item.label}</span>
                      <div className="flex items-center gap-6">
                        <span className="text-white text-lg font-bold">{item.value}</span>
                        <span className="text-[#E2B13C] opacity-0 group-hover:opacity-100 transition-opacity">Edit</span>
                      </div>
                   </div>
                 ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-md hover:bg-white/10 transition-all cursor-pointer group">
                  <div className="w-12 h-12 bg-[#E2B13C]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#E2B13C] transition-all">
                    <svg className="w-6 h-6 text-[#E2B13C] group-hover:text-[#022c22]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                  </div>
                  <h5 className="text-white text-lg font-bold mb-2">Security</h5>
                  <p className="text-white/40 text-xs">Update your password and two-factor authentication.</p>
               </div>
               <div className="bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-md hover:bg-white/10 transition-all cursor-pointer group">
                  <div className="w-12 h-12 bg-[#E2B13C]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#E2B13C] transition-all">
                    <svg className="w-6 h-6 text-[#E2B13C] group-hover:text-[#022c22]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
                  </div>
                  <h5 className="text-white text-lg font-bold mb-2">Payments</h5>
                  <p className="text-white/40 text-xs">Manage your credit cards and billing information.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
