import { useState, useEffect } from 'react';
import type { FC } from 'react';
import bookingService from '../../services/booking.service';
import type { Booking } from '../../services/booking.service';

export const AdminBookingsManagement: FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getAll();
      setBookings(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-[#E2B13C] p-8">Loading Bookings...</div>;

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-[#0f172a] p-8 rounded-3xl border border-white/5 flex justify-between items-center">
         <div>
            <h2 className="text-3xl font-serif italic text-white mb-2">Live Bookings</h2>
            <p className="text-white/40 text-sm">Real-time view of all reservations across the hotel.</p>
         </div>
         <div className="flex items-center gap-3">
             <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]"></span>
             <span className="text-[0.6rem] bg-white/5 px-3 py-1 rounded-full uppercase tracking-widest text-emerald-500 font-bold">Synchronized</span>
         </div>
      </div>

      <div className="bg-[#0f172a] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="p-6 text-[0.6rem] uppercase tracking-widest font-black text-white/40">Guest</th>
                <th className="p-6 text-[0.6rem] uppercase tracking-widest font-black text-white/40">Room</th>
                <th className="p-6 text-[0.6rem] uppercase tracking-widest font-black text-white/40">Check In/Out</th>
                <th className="p-6 text-[0.6rem] uppercase tracking-widest font-black text-white/40">Total</th>
                <th className="p-6 text-[0.6rem] uppercase tracking-widest font-black text-white/40">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-[#E2B13C]/10 text-[#E2B13C] flex items-center justify-center font-black">
                          {b.user?.full_name?.charAt(0) || '?'}
                       </div>
                       <div>
                          <p className="text-sm font-bold text-white group-hover:text-[#E2B13C] transition-colors">{b.user?.full_name}</p>
                          <p className="text-[0.65rem] text-white/40">{b.user?.email}</p>
                       </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                       <span className="text-lg">🛏️</span>
                       <div>
                          <p className="text-sm font-bold text-white mb-0.5">Room {b.room?.roomNumber}</p>
                          <span className="text-[0.55rem] uppercase tracking-widest px-2 py-0.5 bg-white/5 rounded text-white/50">{b.room?.category}</span>
                       </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-white/80">IN: {new Date(b.checkInDate).toLocaleDateString()}</span>
                      <span className="text-xs text-white/40">OUT: {new Date(b.checkOutDate).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="text-lg font-serif italic text-[#E2B13C]">${b.totalPrice?.toLocaleString()}</span>
                    {b.paymentStatus === 'paid' && <span className="ml-2 text-[0.5rem] bg-emerald-500/20 text-emerald-400 px-1 py-0.5 rounded uppercase tracking-widest">Paid</span>}
                  </td>
                  <td className="p-6">
                     <span className={`text-[0.6rem] uppercase tracking-widest px-3 py-1.5 rounded-lg font-black border ${
                        b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        b.status === 'cancelled' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                     }`}>
                       {b.status}
                     </span>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr><td colSpan={5} className="p-10 text-center text-white/40">No bookings available in the system.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
