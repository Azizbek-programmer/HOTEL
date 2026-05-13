import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../../api/axios';

export const AdminUsersManagement: FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      const allUsers = Array.isArray(res.data) ? res.data : (res.data.users || []);
      // Foydalanuvchilar tabida faqat GUEST lar chiqishi kerak, hodimlar (STAFF, ADMIN) Xodimlar panelida chiqadi.
      setUsers(allUsers.filter(u => u.role === 'GUEST'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMessageUser = (user: any) => {
    const chatEvent = new CustomEvent('openLiveChat', { detail: { staffId: user.id } });
    window.dispatchEvent(chatEvent);
  };

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.guestId?.includes(searchTerm) ||
    u.bookings?.some((b: any) => b.passportNumber?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <div className="text-[#E2B13C] p-8">Loading Users...</div>;

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[#0f172a] p-8 rounded-3xl border border-white/5">
         <div>
            <h2 className="text-3xl font-serif italic text-white mb-2">Guest Directory</h2>
            <p className="text-white/40 text-sm">View all guest profiles, their booking history and message them.</p>
         </div>
         <div className="relative w-full md:w-auto min-w-[300px]">
           <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
           <input 
             type="text" 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             placeholder="Search by ID, passport, name or email..."
             className="w-full bg-white/5 border border-white/10 text-white rounded-full pl-12 pr-6 py-3 focus:outline-none focus:border-[#E2B13C] transition-colors"
           />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <div key={user.id} className="bg-[#0f172a] rounded-3xl border border-white/5 p-6 hover:border-[#E2B13C]/50 transition-colors flex flex-col justify-between">
            <div>
              <div className="w-16 h-16 bg-[#E2B13C]/10 text-[#E2B13C] rounded-2xl flex items-center justify-center text-xl font-bold mb-6">
                 {user.full_name?.charAt(0) || 'U'}
              </div>
              <div className="flex justify-between items-start mb-1">
                <h3 className="text-xl font-bold text-white truncate" title={user.full_name}>{user.full_name}</h3>
                {user.guestId && (
                  <span className="bg-[#E2B13C]/10 text-[#E2B13C] px-2 py-1 rounded text-[0.6rem] font-black tracking-widest border border-[#E2B13C]/20">
                    ID: {user.guestId}
                  </span>
                )}
              </div>
              <p className="text-sm text-white/50 mb-4 truncate" title={user.email}>{user.email}</p>
              
              <div className="space-y-2 mb-8">
                 <div className="flex justify-between text-xs border-b border-white/5 pb-2">
                    <span className="text-white/30 uppercase tracking-widest font-black">Status</span>
                    <span className="text-emerald-400">{user.status}</span>
                 </div>
                 <div className="flex justify-between text-xs pb-2">
                    <span className="text-white/30 uppercase tracking-widest font-black">Joined</span>
                    <span className="text-white">{new Date(user.created_at).toLocaleDateString()}</span>
                 </div>
              </div>
            </div>

            <div className="flex gap-4">
               <button 
                 onClick={() => setActiveUser(user)}
                 className="flex-1 py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
               >
                 View Profile
               </button>
               <button 
                 onClick={() => handleMessageUser(user)}
                 className="flex-1 py-3 bg-[#E2B13C]/10 text-[#E2B13C] border border-[#E2B13C]/20 hover:bg-[#E2B13C] hover:text-[#022c22] rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
               >
                 Message
               </button>
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
          <div className="col-span-full text-center text-white/40 py-12">
            Hech qanday foydalanuvchi topilmadi.
          </div>
        )}
      </div>

      {activeUser && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#0f172a] border border-[#E2B13C]/30 w-full max-w-lg p-8 rounded-3xl shadow-2xl relative">
              <button onClick={() => setActiveUser(null)} className="absolute top-6 right-6 text-white/40 hover:text-white text-xl">✕</button>
              <h3 className="text-2xl font-serif italic text-white mb-6">Guest Profile</h3>
              
              <div className="space-y-4 text-sm">
                 <div><span className="text-white/40 block mb-1">Full Name</span><div className="bg-white/5 p-4 rounded-xl">{activeUser.full_name}</div></div>
                 <div><span className="text-white/40 block mb-1">Email</span><div className="bg-white/5 p-4 rounded-xl">{activeUser.email}</div></div>
                 <div><span className="text-white/40 block mb-1">Phone</span><div className="bg-white/5 p-4 rounded-xl">{activeUser.phone || 'Not provided'}</div></div>
              </div>
              <button 
                 onClick={() => { setActiveUser(null); handleMessageUser(activeUser); }}
                 className="w-full mt-8 py-4 bg-[#E2B13C] text-[#022c22] rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-[#c99a2c] transition-colors"
               >
                 Send Direct Message
               </button>
            </div>
         </div>
      )}
    </div>
  );
};
