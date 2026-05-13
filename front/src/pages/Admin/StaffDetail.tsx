import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../../api/axios';

interface StaffDetailProps {
  staffId: string;
  onBack: () => void;
}

export const StaffDetail: FC<StaffDetailProps> = ({ staffId, onBack }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/users/staff-detail/${staffId}`);
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch staff details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [staffId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[500px]">
        <div className="w-8 h-8 border-2 border-[#E2B13C] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) return <div className="text-white p-10">Ma'lumot yuklashda xatolik.</div>;

  const { profile, workLog } = data;

  return (
    <div className="animate-fadeIn max-w-5xl mx-auto px-4 sm:px-0">
      {/* Top Navigation & Profile Summary */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-[#E2B13C] hover:text-[#020617] transition-all group"
          >
            <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
          </button>
          <div>
            <h2 className="text-4xl font-black text-white tracking-tight">{profile.full_name}</h2>
            <p className="text-[#E2B13C] text-[0.65rem] font-black uppercase tracking-[4px] mt-1">Staff Performance Portfolio</p>
          </div>
        </div>
        <div className="flex items-center gap-6 bg-white/[0.02] border border-white/5 p-4 rounded-3xl backdrop-blur-md">
           <div className="text-right">
              <p className="text-white/30 text-[0.6rem] font-black uppercase tracking-widest leading-none mb-1">Status</p>
              <p className="text-emerald-400 font-bold text-sm tracking-widest uppercase">{profile.status}</p>
           </div>
           <div className="w-[1px] h-10 bg-white/10"></div>
           <div className="text-right">
              <p className="text-white/30 text-[0.6rem] font-black uppercase tracking-widest leading-none mb-1">Role</p>
              <p className="text-white font-bold text-sm tracking-widest uppercase">{profile.role}</p>
           </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 gap-16">
        
        {/* Activity Timeline */}
        <div className="space-y-12">
          <div className="flex items-center gap-4">
             <h3 className="text-xl font-bold text-white whitespace-nowrap">Daily Work Progress</h3>
             <div className="h-[1px] flex-grow bg-gradient-to-r from-white/10 to-transparent"></div>
          </div>

          {Object.keys(workLog).length === 0 ? (
            <div className="text-center py-24 bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem]">
               <p className="text-white/20 font-bold uppercase tracking-widest">No activity data recorded yet</p>
            </div>
          ) : (
            <div className="relative space-y-16">
               {/* Timeline Vertical Line */}
               <div className="absolute left-6 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#E2B13C] via-white/5 to-transparent hidden sm:block"></div>

               {Object.keys(workLog).sort().reverse().map(date => {
                 const dayData = workLog[date];
                 return (
                   <div key={date} className="relative sm:pl-20">
                      {/* Date Indicator Circle */}
                      <div className="absolute left-0 top-2 w-12 h-12 bg-[#020617] border-2 border-[#E2B13C] rounded-full hidden sm:flex items-center justify-center z-10 shadow-[0_0_15px_rgba(226,177,60,0.2)]">
                         <span className="text-[0.6rem] font-black text-[#E2B13C] uppercase text-center leading-none">
                            {new Date(date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                         </span>
                      </div>

                      {/* Day Summary Card */}
                      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                         <div>
                            <h4 className="text-2xl font-bold text-white mb-1">
                               {new Date(date).toLocaleDateString('uz-UZ', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </h4>
                            <p className="text-[#E2B13C] text-[0.7rem] font-black uppercase tracking-widest flex items-center gap-2">
                               <span className="w-2 h-2 bg-[#E2B13C] rounded-full animate-pulse"></span>
                               {dayData.summary}
                            </p>
                         </div>
                      </div>

                      {/* Task Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {dayData.tasks.map((task: any) => (
                           <div key={task.id} className="bg-[#0f172a] border border-white/5 hover:border-white/20 rounded-3xl p-6 transition-all group/task relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover/task:bg-emerald-500/10 transition-colors"></div>
                              
                              <div className="flex justify-between items-start mb-6 relative z-10">
                                 <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-lg">
                                       {task.service?.name.toLowerCase().includes('clean') ? '🧹' : 
                                        task.service?.name.toLowerCase().includes('food') ? '🍱' : '🛎️'}
                                    </div>
                                    <div>
                                       <p className="text-white font-bold text-lg leading-none mb-1">Room {task.booking?.room?.roomNumber}</p>
                                       <p className="text-white/40 text-[0.65rem] font-bold uppercase tracking-widest">{task.service?.name}</p>
                                    </div>
                                 </div>
                                 <span className={`px-3 py-1 rounded-full text-[0.55rem] font-black uppercase tracking-widest ${
                                    task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                                 }`}>
                                    {task.status}
                                 </span>
                              </div>

                              <div className="flex justify-between items-center pt-4 border-t border-white/5 relative z-10">
                                 <span className="text-white/20 text-[0.6rem] font-black uppercase tracking-widest">{task.booking?.room?.category} Suite</span>
                                 <span className="text-white/10 text-[0.55rem] font-mono">#{task.id.slice(0,8).toUpperCase()}</span>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                 );
               })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
