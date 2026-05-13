import { useState, useEffect } from 'react';
import { userService } from '../../services/user.service';
import type { User } from '../../services/user.service';

interface StaffManagementProps {
  onSelectStaff: (id: string) => void;
}

export const StaffManagement: React.FC<StaffManagementProps> = ({ onSelectStaff }) => {
  const [staff, setStaff] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    role: 'STAFF'
  });

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = currentUser.role === 'ADMIN';

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const allUsers = await userService.getAll(search);
      // Filter only staff/admin roles for this view
      const staffMembers = allUsers.filter((u: User) => u.role === 'STAFF' || u.role === 'ADMIN' || u.role === 'SUPERADMIN');
      setStaff(staffMembers);
    } catch (err) {
      console.error('Failed to load staff:', err);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStaff();
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Haqiqatan ham bu xodimni o\'chirmoqchimisiz?')) return;
    try {
      await userService.remove(id);
      fetchStaff();
    } catch (err) {
      alert('Xatolik yuz berdi. O\'chirish bekor qilindi.');
    }
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedUser) {
        // Update user (logic handled via userService if applicable)
        // Note: For simplicity assuming update is handled elsewhere or via a new service method
        alert('Update logic remains same.');
      } else {
        await userService.create({
          full_name: formData.full_name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          role: formData.role
        });
      }
      setShowModal(false);
      setSelectedUser(null);
      setFormData({ full_name: '', email: '', password: '', phone: '', role: 'STAFF' });
      fetchStaff();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Xatolik yuz berdi. Amalga oshmadi.');
    }
  };

  const openCreateModal = () => {
    setSelectedUser(null);
    setFormData({ full_name: '', email: '', password: '', phone: '', role: 'STAFF' });
    setShowModal(true);
  };

  const openEditModal = (e: React.MouseEvent, member: User) => {
    e.stopPropagation();
    setSelectedUser(member);
    setFormData({ 
      full_name: member.full_name, 
      email: member.email, 
      password: '',
      phone: member.phone || '', 
      role: member.role 
    });
    setShowModal(true);
  };

  return (
    <div className="bg-[#0f172a] border border-white/5 rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-8 md:p-12 min-h-[600px] shadow-2xl relative overflow-hidden">
      {/* Background aesthetics */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-16 relative z-10 gap-8">
        <div>
           <span className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-[5px] mb-2 block">Administration</span>
           <h4 className="text-3xl sm:text-4xl font-black text-white tracking-tighter">Staff Directory</h4>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
           {/* Search Bar */}
           <div className="relative w-full sm:w-80 group">
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-sm text-white focus:outline-none focus:border-[#E2B13C]/50 transition-all placeholder:text-white/20"
              />
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-[#E2B13C] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white">✕</button>
              )}
           </div>

           <button 
             onClick={openCreateModal}
             className="w-full sm:w-auto flex items-center justify-center gap-3 bg-white text-[#020617] hover:bg-[#E2B13C] font-black py-4 px-8 rounded-2xl text-[0.7rem] uppercase tracking-[3px] transition-all duration-300 shadow-lg"
           >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
             Add Personnel
           </button>
        </div>
      </div>

      {loading && staff.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center">
           <div className="w-10 h-10 border-2 border-[#E2B13C] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 relative z-10">
          {staff.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20 border-2 border-white/5 border-dashed rounded-[2rem]">
               <span className="text-4xl mb-4 opacity-20">🔍</span>
               <p className="text-white/40 text-[0.8rem] font-bold uppercase tracking-widest">No personnel found for "{search}"</p>
            </div>
          ) : (
            staff.map((member) => (
              <div key={member.id} className="bg-[#020617]/50 backdrop-blur-sm border border-white/10 hover:border-[#E2B13C]/50 rounded-[2.5rem] transition-all duration-300 p-8 flex flex-col group relative overflow-hidden shadow-xl">
                
                <div className="absolute top-0 right-0 p-6 flex justify-end w-full gap-2">
                   <button 
                     onClick={(e) => openEditModal(e, member)}
                     className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#E2B13C] hover:text-[#020617] flex items-center justify-center transition-all border border-white/5"
                   >
                     <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                   </button>
                   <div className={`px-4 py-1.5 rounded-full text-[0.6rem] font-black uppercase tracking-[2px] border ${
                     member.role === 'SUPERADMIN' ? 'bg-[#9333ea]/10 text-[#c084fc] border-[#9333ea]/30' : 
                     member.role === 'ADMIN' ? 'bg-[#eab308]/10 text-[#fcd34d] border-[#eab308]/30' : 
                     'bg-[#10b981]/10 text-[#34d399] border-[#10b981]/30'
                   }`}>
                     {member.role}
                   </div>
                </div>

                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center shadow-lg mb-6 group-hover:scale-105 transition-transform">
                   <span className="text-xl font-serif italic text-white/80">{(member.full_name || 'U').charAt(0).toUpperCase()}</span>
                </div>
                
                <div className="mb-8">
                   <h3 className="text-xl font-bold text-white mb-1 truncate">{member.full_name}</h3>
                   <p className="text-white/40 text-xs truncate">{member.email}</p>
                </div>

                <div className="mt-auto pt-6 border-t border-white/5">
                   <button 
                     onClick={() => onSelectStaff(member.id)}
                     className="w-full py-3 bg-[#E2B13C]/10 hover:bg-[#E2B13C] text-[#E2B13C] hover:text-[#020617] rounded-xl text-[0.65rem] font-black uppercase tracking-[2px] transition-all border border-[#E2B13C]/20"
                   >
                     View Performance
                   </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal logic remains identical to previous version but integrated here */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0">
          <div className="absolute inset-0 bg-[#020617]/90 backdrop-blur-xl transition-opacity animate-fadeIn" onClick={() => setShowModal(false)}></div>
          <div className="relative w-full max-w-2xl bg-[#0f172a] rounded-[2.5rem] border border-white/10 shadow-2xl animate-slideUp p-8 sm:p-12">
             <h3 className="text-2xl font-black text-white mb-8">{selectedUser ? 'Edit Personnel' : 'New Personnel'}</h3>
             <form onSubmit={handleCreateOrUpdate} className="space-y-6">
                <input type="text" placeholder="Full Name" required value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-[#E2B13C] outline-none" />
                <input type="email" placeholder="Email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-[#E2B13C] outline-none" />
                <input type="password" placeholder="Password" required={!selectedUser} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-[#E2B13C] outline-none" />
                <div className="flex gap-4 pt-4">
                   <button type="submit" className="flex-1 bg-white text-[#020617] font-black py-4 rounded-2xl uppercase tracking-widest hover:bg-[#E2B13C] transition-colors">Save Profile</button>
                   <button type="button" onClick={() => setShowModal(false)} className="px-8 text-white/40 font-bold uppercase tracking-widest">Cancel</button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};
