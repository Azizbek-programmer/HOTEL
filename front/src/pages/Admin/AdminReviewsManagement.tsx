import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../../api/axios';

export const AdminReviewsManagement: FC = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reviews');
      setReviews(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-[#E2B13C] p-8">Loading Reviews...</div>;

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-[#0f172a] p-8 rounded-3xl border border-white/5">
         <h2 className="text-3xl font-serif italic text-white mb-2">Guest Feedback & Reviews</h2>
         <p className="text-white/40 text-sm">Read all room and service comments left by the users.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map((r) => (
          <div key={r.id} className="bg-[#0f172a] p-6 rounded-3xl border border-white/5 relative">
             <div className="flex justify-between items-start mb-4 border-b border-white/5 pb-4">
                <div>
                   <span className={`text-[0.6rem] uppercase tracking-widest px-2 py-1 rounded font-black ${r.type === 'ROOM' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-cyan-500/10 text-cyan-400'}`}>
                     {r.type} REVIEW
                   </span>
                   <p className="font-bold text-white mt-2 mb-1">{r.user?.full_name}</p>
                   <p className="text-[0.65rem] text-white/40 font-mono">{new Date(r.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex text-[#E2B13C]">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span key={star} className={`text-xl ${star <= r.rating ? '' : 'opacity-20'}`}>★</span>
                  ))}
                </div>
             </div>
             
             {r.type === 'ROOM' && r.room && (
               <div className="text-[0.7rem] uppercase tracking-widest text-emerald-500 mb-2 font-black">
                 Room {r.room.roomNumber} ({r.room.category})
               </div>
             )}
             
             <p className="text-white/60 text-sm italic leading-relaxed">
                "{r.comment || 'No comment provided.'}"
             </p>
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="text-white/40 p-8 border border-white/5 rounded-3xl text-center md:col-span-2">
            No reviews left yet.
          </div>
        )}
      </div>
    </div>
  );
};
