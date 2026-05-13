import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../api/axios';

export const PersonalProfile: FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Edit mode toggles
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: ''
  });

  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users/me');
      setUser(res.data);
      setFormData({
        full_name: res.data.full_name || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        password: ''
      });
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const payload: any = {
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
      };
      
      if (formData.password && formData.password.trim().length >= 6) {
        payload.password = formData.password;
      }

      await api.patch('/users/me', payload);
      setMessage({ text: 'Profile successfully updated.', type: 'success' });
      setIsEditMode(false);
      
      fetchProfile();
      
      // Sync Header
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const p = JSON.parse(savedUser);
        p.full_name = payload.full_name;
        p.email = payload.email;
        p.phone = payload.phone;
        localStorage.setItem('user', JSON.stringify(p));
      }

    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Error updating profile', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex h-[400px] items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#E2B13C]/20 border-t-[#E2B13C] rounded-full animate-spin"></div>
    </div>
  );
  
  if (!user) return <div className="text-rose-400">Failed to load profile.</div>;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-0 animate-fadeInUp">
      
      {/* Banner / Header */}
      <div className="relative w-full h-[250px] rounded-[3rem] overflow-hidden mb-12 shadow-2xl group border border-white/10">
         <div className="absolute inset-0 bg-gradient-to-r from-[#033a2d] to-[#011a14]"></div>
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
         <div className="absolute -right-20 -top-40 w-96 h-96 bg-[#E2B13C] rounded-full blur-[120px] opacity-20"></div>
         
         <div className="absolute bottom-10 left-10 flex items-end gap-8">
            <div className="w-32 h-32 rounded-3xl bg-black/40 backdrop-blur-md border border-[#E2B13C]/40 flex items-center justify-center shadow-[0_0_50px_rgba(226,177,60,0.15)] group-hover:scale-105 transition-transform duration-500">
               <span className="text-6xl font-serif italic text-[#E2B13C]">{user.full_name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="pb-2">
               <p className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-[8px] mb-2">Authenticated Identity</p>
               <h1 className="text-5xl font-black text-white tracking-tighter leading-none mb-2">{user.full_name}</h1>
               <p className="text-white/60 font-medium text-sm flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                  {user.status || 'ACTIVE'} SESSION
               </p>
            </div>
         </div>
         
         {!isEditMode && (
           <button 
              onClick={() => setIsEditMode(true)}
              className="absolute top-10 right-10 flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-[#E2B13C] text-white hover:text-[#022c22] rounded-full font-black uppercase tracking-widest text-[0.7rem] backdrop-blur-md transition-all duration-300 border border-white/20"
           >
              Configure Profile
           </button>
         )}
      </div>

      {message.text && (
        <div className={`p-6 rounded-2xl mb-8 font-bold border flex items-center gap-4 ${message.type === 'success' ? 'bg-[#033a2d]/50 text-emerald-400 border-emerald-500/30' : 'bg-rose-950/50 text-rose-400 border-rose-500/30'}`}>
          <span>{message.type === 'success' ? '✓' : '⚠'}</span>
          {message.text}
        </div>
      )}

      {/* Content Region */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Sidebar - Account Status */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-[#0f172a] rounded-[2.5rem] p-8 border border-white/5 relative overflow-hidden">
              <h3 className="text-white/40 text-[0.65rem] font-black uppercase tracking-[4px] mb-6 block">Privileges</h3>
              <div className="flex items-center gap-4 mb-8">
                 <div className="w-14 h-14 bg-[#E2B13C]/10 rounded-2xl border border-[#E2B13C]/20 flex items-center justify-center text-[#E2B13C]">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                 </div>
                 <div>
                   <p className="text-2xl font-black text-white">{user.role}</p>
                   <p className="text-[0.65rem] text-emerald-500 font-bold uppercase tracking-widest">Access Level</p>
                 </div>
              </div>
              
              <div className="space-y-4">
                 <div className="bg-[#050b14] p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                    <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Join Year</span>
                    <span className="text-white font-mono">{new Date(user.created_at).getFullYear()}</span>
                 </div>
                 <div className="bg-[#050b14] p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                    <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Account ID</span>
                    <span className="text-[#E2B13C] font-mono text-xs max-w-[100px] truncate">{user.id}</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Right Content - Profile Details / Form */}
        <div className="lg:col-span-2">
           <div className="bg-[#0f172a] rounded-[2.5rem] p-10 border border-white/5 shadow-2xl relative">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#E2B13C]/50 to-transparent"></div>
             
             <h3 className="text-[#E2B13C] text-[0.65rem] font-black uppercase tracking-[3px] mb-8 pb-4 border-b border-white/5">
                {isEditMode ? 'Modify Identification Data' : 'Identification Data'}
             </h3>

             {!isEditMode ? (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div>
                   <span className="block text-white/30 text-[0.6rem] font-black uppercase tracking-widest mb-2">Legal Name</span>
                   <p className="text-xl font-bold text-white tracking-tight">{user.full_name}</p>
                 </div>
                 <div>
                   <span className="block text-white/30 text-[0.6rem] font-black uppercase tracking-widest mb-2">Registered Email</span>
                   <p className="text-xl font-bold text-white tracking-tight break-all">{user.email}</p>
                 </div>
                 <div>
                   <span className="block text-white/30 text-[0.6rem] font-black uppercase tracking-widest mb-2">Contact Number</span>
                   <p className="text-xl font-bold text-white tracking-tight">{user.phone || '— Unspecified —'}</p>
                 </div>
                 <div>
                   <span className="block text-white/30 text-[0.6rem] font-black uppercase tracking-widest mb-2">Security Status</span>
                   <p className="text-xl font-bold text-emerald-500 tracking-tight">Protected</p>
                 </div>
               </div>
             ) : (
               <form onSubmit={handleUpdate} className="space-y-8 animate-fadeIn">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="relative group">
                     <input type="text" id="fname" required value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-4 text-lg text-white focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Name" />
                     <label htmlFor="fname" className="absolute left-0 top-4 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.65rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.65rem] peer-valid:uppercase peer-valid:tracking-widest">Legal Name</label>
                   </div>
                   <div className="relative group">
                     <input type="email" id="femail" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-4 text-lg text-white focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Email" />
                     <label htmlFor="femail" className="absolute left-0 top-4 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.65rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.65rem] peer-valid:uppercase peer-valid: tracking-widest">Email Address</label>
                   </div>
                   <div className="relative group">
                     <input type="text" id="fphone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-4 text-lg text-white focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Phone" />
                     <label htmlFor="fphone" className="absolute left-0 top-4 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.65rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.65rem] peer-valid:uppercase peer-valid:tracking-widest">Phone Number (Optional)</label>
                   </div>
                   <div className="relative group">
                     <input type="password" id="fpass" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-4 text-lg text-white focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Password" />
                     <label htmlFor="fpass" className="absolute left-0 top-4 text-white/40 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.65rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.65rem] peer-valid:uppercase peer-valid:tracking-widest">New Password (Leave blank to keep)</label>
                   </div>
                 </div>

                 <div className="pt-8 flex gap-4">
                   <button type="submit" disabled={saving} className="bg-[#E2B13C] hover:bg-white text-[#022c22] px-10 py-4 rounded-full font-black uppercase tracking-[3px] text-[0.7rem] transition-colors disabled:opacity-50">
                      {saving ? 'Synchronizing...' : 'Save Configuration'}
                   </button>
                   <button type="button" onClick={() => { setIsEditMode(false); setMessage({text:'', type:''}); fetchProfile(); }} className="px-10 py-4 border border-white/20 hover:border-white text-white rounded-full font-bold uppercase tracking-[3px] text-[0.7rem] transition-colors">
                      Discard Changes
                   </button>
                 </div>
               </form>
             )}
           </div>
        </div>

      </div>
    </div>
  );
};
