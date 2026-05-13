import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import roomService from '../../services/room.service';
import type { Room } from '../../services/room.service';
import { PersonalProfile } from '../../components/PersonalProfile';
import { LiveChat } from '../../components/LiveChat';
import api from '../../api/axios';
import { showToast } from '../../components/ToastContainer';

const StaffDashboard: FC = () => {
  const navigate = useNavigate();
  const [user] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : { full_name: 'Housekeeping Staff', role: 'STAFF' };
  });

  const [activeTab, setActiveTab] = useState('Overview');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [foods, setFoods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Food Modal State
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<any>(null);
  const [foodFormData, setFoodFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'MAIN',
    inventoryCount: 50,
    image: ''
  });

  const navItems = [
    { label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { label: 'Rooms', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { label: 'Tasks', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
    { label: 'Foods', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
  ];

  const fetchData = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const [roomsRes, tasksRes, foodsRes] = await Promise.all([
        roomService.getAll({}),
        api.get('/services/requests/all'),
        api.get('/food/menu')
      ]);
      setRooms(Array.isArray(roomsRes) ? roomsRes : []);
      setTasks(tasksRes.data);
      setFoods(foodsRes.data);
    } catch (err) {
      console.error('Failed to fetch staff data:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Poll for new tasks/updates every 5 seconds
    const interval = setInterval(() => {
      // Use silent fetch to avoid triggering the loading spinner every 5 seconds
      Promise.all([
        roomService.getAll({}),
        api.get('/services/requests/all'),
        api.get('/food/menu')
      ]).then(([roomsRes, tasksRes, foodsRes]) => {
        setRooms(Array.isArray(roomsRes) ? roomsRes : []);
        setTasks(tasksRes.data);
        setFoods(foodsRes.data);
      }).catch(err => console.error('Silent poll failed:', err));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (roomId: string, newServiceStatus: string) => {
    try {
      await roomService.updateStatus(roomId, { serviceStatus: newServiceStatus });
      showToast(`Room status updated to ${newServiceStatus}`, 'success');
      fetchData(false);
    } catch (err) {
      showToast('Failed to update room status', 'error');
    }
  };

  const handleClaimTask = async (id: string) => {
    try {
      await api.post(`/services/requests/${id}/claim`);
      showToast('Task claimed successfully', 'success');
      fetchData(false);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to claim task', 'error');
    }
  };

  const handleCompleteTask = async (id: string) => {
    try {
      await api.post(`/services/requests/${id}/complete`);
      showToast('Task marked as completed', 'success');
      fetchData(false);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to complete task', 'error');
    }
  };

  const handleCancelTask = async (id: string) => {
    if (!window.confirm('Cancel this task?')) return;
    try {
      await api.post(`/services/requests/${id}/cancel`);
      showToast('Task cancelled', 'info');
      fetchData(false);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to cancel task', 'error');
    }
  };

  const handleFoodSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingFood) {
        await api.post(`/food/cms/${editingFood.id}`, foodFormData);
        showToast('Update request sent to Admin', 'success');
      } else {
        await api.post('/food/cms', foodFormData);
        showToast('Creation request sent to Admin', 'success');
      }
      setIsFoodModalOpen(false);
      fetchData(false);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Error saving food', 'error');
    }
  };

  const openFoodModal = (food: any = null) => {
    if (food) {
      setEditingFood(food);
      setFoodFormData({
        name: food.name,
        description: food.description || '',
        price: food.price,
        category: food.category,
        inventoryCount: food.inventoryCount || 50,
        image: food.image || ''
      });
    } else {
      setEditingFood(null);
      setFoodFormData({ name: '', description: '', price: 0, category: 'MAIN', inventoryCount: 50, image: '' });
    }
    setIsFoodModalOpen(true);
  };

  const handleLogout = async () => {
    if (window.confirm('Do you want to log out?')) {
      await authService.logout();
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white flex font-sans overflow-hidden">
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0f172a] border-r border-white/5 transform transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8">
          <div className="flex items-center gap-4 mb-16">
            <div className="w-10 h-10 border-2 border-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-emerald-500 font-serif italic text-xl font-bold">L</span>
            </div>
            <h1 className="text-lg tracking-[4px] font-black uppercase">
              Staff<span className="text-emerald-500">Hub</span>
            </h1>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <button 
                key={item.label} 
                onClick={() => { setActiveTab(item.label); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${activeTab === item.label ? 'bg-emerald-500/10 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'text-white/50 hover:bg-white/5'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} /></svg>
                <span className="text-[0.7rem] font-black uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-8 left-8 right-8">
           <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-rose-500/10 text-rose-400 transition-all text-[0.7rem] font-black uppercase tracking-widest border border-rose-500/10">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              Logout
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow lg:ml-72 bg-[#020617] h-screen overflow-y-auto custom-scrollbar relative">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#020617]/80 backdrop-blur-md border-b border-white/5 p-6 flex justify-between items-center transition-all">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
            <div>
               <h2 className="text-xl font-black tracking-tight">{activeTab}</h2>
               <p className="text-white/40 text-[0.6rem] uppercase tracking-widest font-bold">Luxe Hotel Management</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsChatOpen(true)}
              className="w-10 h-10 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all relative"
            >
              <svg className={`w-5 h-5 transition-colors ${unreadCount > 0 ? 'text-[#E2B13C]' : 'text-white/60'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full animate-pulse border-2 border-[#020617]"></span>}
            </button>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-black uppercase tracking-widest">{user.full_name}</p>
              <span className="text-[0.6rem] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded uppercase">{user.role}</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 pb-32">
          
          {loading && (
             <div className="flex items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
             </div>
          )}

          {!loading && activeTab === 'Overview' && (
            <div className="space-y-12 animate-fadeIn">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-[#0f172a] p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                     <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-500/10 rounded-full blur-xl group-hover:bg-rose-500/20 transition-all"></div>
                     <p className="text-white/40 text-[0.65rem] font-black uppercase tracking-widest mb-4">Urgent Actions</p>
                     <h3 className="text-4xl font-black text-rose-400">{rooms.filter(r => r.serviceStatus === 'dirty').length}</h3>
                     <p className="text-xs text-white/40 mt-2 font-bold">Dirty rooms awaiting cleaning</p>
                  </div>
                  <div className="bg-[#0f172a] p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                     <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-xl group-hover:bg-amber-500/20 transition-all"></div>
                     <p className="text-white/40 text-[0.65rem] font-black uppercase tracking-widest mb-4">Active Tasks</p>
                     <h3 className="text-4xl font-black text-amber-400">{tasks.filter(t => t.status === 'pending').length}</h3>
                     <p className="text-xs text-white/40 mt-2 font-bold">Open service requests</p>
                  </div>
                  <div className="bg-[#0f172a] p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                     <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all"></div>
                     <p className="text-white/40 text-[0.65rem] font-black uppercase tracking-widest mb-4">Operations</p>
                     <h3 className="text-4xl font-black text-emerald-400">Stable</h3>
                     <p className="text-xs text-white/40 mt-2 font-bold">System performance optimal</p>
                  </div>
               </div>

               <div className="bg-white/5 rounded-[2rem] p-10 border border-white/5">
                  <h4 className="text-xl font-bold mb-6">Quick Tools</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     <button onClick={() => setActiveTab('Tasks')} className="flex flex-col items-center gap-4 p-6 bg-[#020617] rounded-3xl border border-white/5 hover:border-emerald-500/30 transition-all group">
                        <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">📋</div>
                        <span className="text-[0.65rem] font-black uppercase tracking-widest">Open Tasks</span>
                     </button>
                     <button onClick={() => setActiveTab('Foods')} className="flex flex-col items-center gap-4 p-6 bg-[#020617] rounded-3xl border border-white/5 hover:border-emerald-500/30 transition-all group">
                        <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">🍕</div>
                        <span className="text-[0.65rem] font-black uppercase tracking-widest">Create Menu</span>
                     </button>
                     <button onClick={() => setIsChatOpen(true)} className="flex flex-col items-center gap-4 p-6 bg-[#020617] rounded-3xl border border-white/5 hover:border-emerald-500/30 transition-all group">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">💬</div>
                        <span className="text-[0.65rem] font-black uppercase tracking-widest">Staff Chat</span>
                     </button>
                     <button onClick={() => setActiveTab('Rooms')} className="flex flex-col items-center gap-4 p-6 bg-[#020617] rounded-3xl border border-white/5 hover:border-emerald-500/30 transition-all group">
                        <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">🛏️</div>
                        <span className="text-[0.65rem] font-black uppercase tracking-widest">Manage Rooms</span>
                     </button>
                  </div>
               </div>
            </div>
          )}

          {!loading && activeTab === 'Rooms' && (
            <div className="animate-fadeIn">
               <div className="bg-[#0f172a] rounded-[2rem] border border-white/5 overflow-hidden shadow-2xl">
                  <div className="p-8 border-b border-white/5 flex justify-between items-center">
                     <div>
                        <h3 className="text-xl font-bold">Housekeeping Inventory</h3>
                        <p className="text-[0.6rem] text-white/40 uppercase tracking-widest font-black mt-1">Status changes sync with guest app live</p>
                     </div>
                     <div className="flex gap-2">
                        <span className="bg-rose-500/10 text-rose-500 px-3 py-1 rounded-full text-[0.6rem] font-black">{rooms.filter(r=>r.serviceStatus==='dirty').length} Dirty</span>
                        <span className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-[0.6rem] font-black">{rooms.filter(r=>r.serviceStatus==='clean').length} Clean</span>
                     </div>
                  </div>
                  <div className="overflow-x-auto">
                     <table className="w-full text-left">
                        <thead>
                           <tr className="bg-white/[0.02] text-[0.65rem] uppercase tracking-widest font-black text-white/40">
                              <th className="px-8 py-5">Room #</th>
                              <th className="px-8 py-5">Guest Status</th>
                              <th className="px-8 py-5">Service Condition</th>
                              <th className="px-8 py-5 text-right">Actions</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                           {rooms.map(room => (
                              <tr key={room.id} className="hover:bg-white/[0.01] transition-colors group">
                                 <td className="px-8 py-6">
                                    <div className="flex items-center gap-3">
                                       <span className="text-xl font-black text-[#E2B13C]">{room.roomNumber}</span>
                                       <span className="text-[0.55rem] bg-white/5 px-2 py-0.5 rounded text-white/50">{room.category}</span>
                                    </div>
                                 </td>
                                 <td className="px-8 py-6">
                                    <span className={`text-[0.65rem] font-black uppercase px-3 py-1 rounded-full ${room.status === 'occupied' ? 'bg-amber-500/10 text-amber-500' : room.status === 'maintenance' ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                       {room.status}
                                    </span>
                                 </td>
                                 <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                       <div className={`w-2 h-2 rounded-full ${room.serviceStatus === 'dirty' ? 'bg-rose-500 animate-pulse' : room.serviceStatus === 'cleaning' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                                       <span className="text-xs font-bold uppercase tracking-widest">{room.serviceStatus}</span>
                                    </div>
                                 </td>
                                 <td className="px-8 py-6 text-right">
                                    <div className="flex gap-2 justify-end">
                                       {room.serviceStatus !== 'dirty' && <button onClick={() => handleStatusChange(room.id, 'dirty')} className="p-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-lg transition-all text-[0.6rem] font-black uppercase tracking-widest">Mark Dirty</button>}
                                       {room.serviceStatus !== 'cleaning' && <button onClick={() => handleStatusChange(room.id, 'cleaning')} className="p-2 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white rounded-lg transition-all text-[0.6rem] font-black uppercase tracking-widest">Start Cleaning</button>}
                                       {room.serviceStatus !== 'clean' && <button onClick={() => handleStatusChange(room.id, 'clean')} className="p-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white rounded-lg transition-all text-[0.6rem] font-black uppercase tracking-widest">Mark Clean</button>}
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>
          )}

          {!loading && activeTab === 'Tasks' && (
            <div className="space-y-8 animate-fadeIn">
               <div className="bg-[#0f172a] rounded-[2rem] border border-white/5 p-10 flex flex-col items-center text-center">
                  <h3 className="text-2xl font-black mb-2">Internal Service Queue</h3>
                  <p className="text-white/40 text-sm max-w-lg mb-8">Service requests are live calls from guest rooms. Claim a task to let other staff know you are handling it.</p>
               </div>

               <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {tasks.filter(t => !t.staffId || t.staffId === user.id).length === 0 ? (
                     <div className="col-span-full py-20 text-center border-2 border-white/5 border-dashed rounded-[2rem]">No active tasks</div>
                  ) : (
                    tasks
                      .filter(t => !t.staffId || t.staffId === user.id)
                      .map(task => {
                        const isMyClaim = task.staffId === user.id;

                        return (
                         <div key={task.id} className="bg-[#0f172a] rounded-[2rem] border border-white/5 p-8 relative overflow-hidden transition-all hover:border-emerald-500/30">
                           <div className="flex justify-between items-start mb-6">
                              <div className="flex items-center gap-4">
                                 <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-2xl border border-emerald-500/20 shadow-inner">
                                    📋
                                 </div>
                                 <div>
                                    <h4 className="text-lg font-black text-white">Room {task.booking?.room?.roomNumber || '—'}</h4>
                                    <p className="text-[0.65rem] text-[#E2B13C] font-bold uppercase tracking-widest">{task.service?.name}</p>
                                 </div>
                              </div>
                              <span className={`text-[0.65rem] font-black uppercase px-3 py-1 rounded-full ${task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : task.status === 'processing' ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-400 animate-pulse'}`}>
                                 {task.status}
                              </span>
                           </div>

                           <div className="bg-black/20 p-5 rounded-2xl mb-8 border border-white/5">
                              <div className="flex items-center gap-3 mb-2">
                                 <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[0.6rem]">👤</div>
                                 <span className="text-xs font-bold text-white/80">{task.user?.full_name}</span>
                              </div>
                              {task.note && (
                               <div className="ml-9 mb-4 p-4 bg-[#020617] rounded-2xl border-l-2 border-[#E2B13C]/50 shadow-inner">
                                  <p className="text-[0.7rem] text-[#E2B13C] italic leading-relaxed font-medium">"{task.note}"</p>
                               </div>
                            )}
                            <p className="text-xs text-white/40 ml-9">Requested: {new Date(task.createdAt).toLocaleString()}</p>
                           </div>

                           <div className="flex gap-4">
                              {task.status === 'pending' && (
                                 <button onClick={() => handleClaimTask(task.id)} className="flex-1 py-4 bg-[#E2B13C] text-[#020617] rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#c99a2c] transition-all">Claim Task</button>
                              )}
                              {task.status === 'processing' && isMyClaim && (
                                 <div className="flex gap-2 flex-1">
                                    <button onClick={() => handleCompleteTask(task.id)} className="flex-1 py-4 bg-emerald-500 text-[#020617] rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-400 transition-all">Complete Task</button>
                                    <button onClick={() => handleCancelTask(task.id)} className="px-6 py-4 bg-rose-500/10 text-rose-500 rounded-2xl font-black uppercase tracking-widest text-[0.6rem] hover:bg-rose-500 hover:text-white transition-all border border-rose-500/20">Cancel</button>
                                 </div>
                              )}
                              {task.status === 'completed' && (
                                 <div className="w-full py-4 bg-white/5 text-white/30 rounded-2xl text-center font-black uppercase tracking-widest text-[0.6rem]">Mission Accomplished</div>
                              )}
                           </div>
                        </div>
                        )
                     })
                  )}
               </div>
            </div>
          )}

          {!loading && activeTab === 'Foods' && (
             <div className="animate-fadeIn">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                   <div>
                      <h3 className="text-2xl font-black">Food CMS</h3>
                      <p className="text-white/40 text-sm">Staff creations require admin review prior to appearing in Guest menus.</p>
                   </div>
                   <button onClick={() => openFoodModal()} className="px-8 py-4 bg-[#E2B13C] text-[#020617] hover:bg-[#c99a2c] rounded-2xl font-black uppercase tracking-widest text-[0.7rem] transition-all flex items-center gap-3">
                      <span className="text-lg">+</span> Add New Item
                   </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                   {foods.map(food => (
                      <div key={food.id} className="bg-[#0f172a] border border-white/5 rounded-[2.5rem] overflow-hidden group">
                         <div className="h-48 relative">
                            <img src={food.image || 'https://images.unsplash.com/photo-1544025162-817ab5fcce9c?w=500'} className="w-full h-full object-cover" alt="" />
                            <div className="absolute top-4 right-4 flex gap-2">
                               <span className={`px-4 py-1.5 rounded-full text-[0.6rem] font-black uppercase border tracking-widest backdrop-blur-md ${food.approvalStatus === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/20 text-amber-400 border-amber-500/20'}`}>
                                  {food.approvalStatus}
                               </span>
                            </div>
                         </div>
                         <div className="p-8">
                            <div className="flex justify-between items-start mb-4">
                               <div>
                                  <h4 className="text-lg font-black">{food.name}</h4>
                                  <span className="text-[0.6rem] uppercase tracking-[3px] text-white/30 font-black">{food.category}</span>
                               </div>
                               <span className="text-xl font-serif italic text-[#E2B13C]">${food.price}</span>
                            </div>
                            <div className="flex gap-4 border-t border-white/5 pt-8 mt-4">
                               <button onClick={() => openFoodModal(food)} className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-white/60 hover:text-[#E2B13C] hover:border-[#E2B13C]/30 text-[0.65rem] font-black uppercase tracking-widest transition-all">Edit Item</button>
                               <span className="px-4 py-3 bg-black/40 rounded-xl text-[0.65rem] font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)]"></div>
                                  Stock: {food.inventoryCount}
                               </span>
                            </div>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {!loading && activeTab === 'Profile' && <PersonalProfile />}

        </div>

        {/* Floating Chat Trigger for Mobile */}
        <button onClick={() => setIsChatOpen(true)} className="lg:hidden fixed bottom-8 right-8 w-16 h-16 bg-[#E2B13C] rounded-full shadow-[0_15px_30px_rgba(226,177,60,0.3)] flex items-center justify-center text-white z-[40]">
           <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
        </button>

      </main>

      {/* Food Modal */}
      {isFoodModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl animate-fadeIn">
           <div className="bg-[#0f172a] w-full max-w-2xl rounded-[3rem] border border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden animate-slideUp">
              <div className="p-10 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                 <div>
                    <span className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-[5px] mb-2 block">CMS Management</span>
                    <h3 className="text-3xl font-black">{editingFood ? 'Refine Delight' : 'Create New Dish'}</h3>
                 </div>
                 <button onClick={() => setIsFoodModalOpen(false)} className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors">✕</button>
              </div>
              <form onSubmit={handleFoodSubmit} className="p-10 space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="relative group">
                      <input type="text" id="f_name" required value={foodFormData.name} onChange={e=>setFoodFormData({...foodFormData, name:e.target.value})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-3 text-lg focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Dish Name" />
                      <label htmlFor="f_name" className="absolute left-0 top-3 text-white/30 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.6rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.6rem] peer-valid:uppercase peer-valid:tracking-widest">Dish Name</label>
                    </div>
                    <div className="relative group">
                      <input type="number" id="f_price" required value={foodFormData.price} onChange={e=>setFoodFormData({...foodFormData, price: Number(e.target.value)})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-3 text-lg focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Price" />
                      <label htmlFor="f_price" className="absolute left-0 top-3 text-white/30 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.6rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.6rem] peer-valid:uppercase peer-valid:tracking-widest">Price ($)</label>
                    </div>
                    <div className="flex flex-col gap-2">
                       <p className="text-[0.6rem] font-black uppercase tracking-[2px] text-white/30">Category</p>
                       <select value={foodFormData.category} onChange={e=>setFoodFormData({...foodFormData, category: e.target.value})} className="w-full bg-white/5 border-2 border-white/10 rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:border-[#E2B13C] appearance-none">
                          <option value="APPETIZER">Appetizer</option>
                          <option value="MAIN">Main Course</option>
                          <option value="DESSERT">Dessert</option>
                          <option value="DRINK">Drinks</option>
                       </select>
                    </div>
                    <div className="relative group pt-6">
                      <input type="number" id="f_inv" required value={foodFormData.inventoryCount} onChange={e=>setFoodFormData({...foodFormData, inventoryCount: Number(e.target.value)})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-3 text-lg focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Stock" />
                      <label htmlFor="f_inv" className="absolute left-0 top-3 text-white/30 text-sm transition-all peer-focus:-top-4 peer-focus:text-[0.6rem] peer-focus:text-[#E2B13C] peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-4 peer-valid:text-[0.6rem] peer-valid:uppercase peer-valid:tracking-widest">Initial Stock</label>
                    </div>
                 </div>
                 <div className="relative group">
                    <input type="text" id="f_img" value={foodFormData.image} onChange={e=>setFoodFormData({...foodFormData, image:e.target.value})} className="peer w-full bg-transparent border-b-2 border-white/10 px-0 py-3 text-sm focus:outline-none focus:border-[#E2B13C] transition-colors placeholder-transparent" placeholder="Image URL" />
                    <label htmlFor="f_img" className="absolute left-0 top-3 text-white/30 text-[0.6rem] uppercase tracking-widest font-black transition-all peer-focus:-top-4 peer-focus:text-[#E2B13C] peer-valid:-top-4">Image Source URL (Unsplash recommended)</label>
                 </div>
                 <div className="relative group">
                    <textarea value={foodFormData.description} onChange={e=>setFoodFormData({...foodFormData, description:e.target.value})} rows={3} className="w-full bg-white/5 border-2 border-white/10 rounded-[2rem] p-6 text-sm placeholder-white/20 focus:outline-none focus:border-[#E2B13C] transition-all" placeholder="Gourmet description..."></textarea>
                 </div>
                 <button type="submit" className="w-full py-5 bg-[#E2B13C] text-[#020617] rounded-[2rem] font-black uppercase tracking-[4px] text-[0.8rem] hover:bg-[#c99a2c] transition-all shadow-[0_20px_40px_rgba(226,177,60,0.2)]">
                    {editingFood ? 'Save Transformations' : 'Dispatch for Approval'}
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* Global LiveChat Panel */}
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />

    </div>
  );
};

export default StaffDashboard;
