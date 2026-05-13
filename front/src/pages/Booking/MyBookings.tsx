import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import bookingService from '../../services/booking.service';
import type { Booking } from '../../services/booking.service';
import reviewService from '../../services/review.service';
import api from '../../api/axios';
import { LiveChat } from '../../components/LiveChat';

const MyBookings: FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Modal States
  const [activeModal, setActiveModal] = useState<'service' | 'rate' | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  // Rate States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  // Service Request States
  const [services, setServices] = useState<any[]>([]);
  const [userRequests, setUserRequests] = useState<any[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [serviceNote, setServiceNote] = useState('');

  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchBookings();
    fetchServices();
    fetchMyRequests();

    const interval = setInterval(() => {
      fetchMyRequests();
    }, 5000); // Poll every 5 seconds for live status updates

    return () => clearInterval(interval);
  }, []);

  const fetchMyRequests = async () => {
    try {
      const res = await api.get('/services/requests/me');
      setUserRequests(res.data);
    } catch (err) {
      console.error('Failed to fetch my requests:', err);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await api.get('/services');
      setServices(res.data);
      if (res.data.length > 0) setSelectedServiceId(res.data[0].id);
    } catch (err) {
      console.error('Failed to fetch services:', err);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (err) {
      console.error('Fetch bookings err:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-400 bg-green-400/10 border border-green-400/20';
      case 'pending': return 'text-yellow-400 bg-yellow-400/10 border border-yellow-400/20';
      case 'cancelled': return 'text-red-400 bg-red-400/10 border border-red-400/20';
      default: return 'text-white/50 bg-white/10';
    }
  };

  const handleRateSubmit = async () => {
    if (!selectedBooking) return;
    try {
      await reviewService.create({
        type: 'ROOM',
        bookingId: selectedBooking.id,
        roomId: selectedBooking.roomId,
        rating,
        comment
      });
      setMessage({ text: 'Thank you for your review!', type: 'success' });
      setTimeout(() => { setActiveModal(null); setMessage({ text: '', type: '' }); }, 2000);
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Error saving review', type: 'error' });
    }
  };

  const handleServiceSubmit = async () => {
    if (!selectedBooking || !selectedServiceId) {
      setMessage({ text: 'Please select a service', type: 'error' });
      return;
    }
    try {
      await api.post('/services/requests', {
        bookingId: selectedBooking.id,
        serviceId: selectedServiceId,
        note: serviceNote
      });
      setMessage({ text: 'Service request sent to hotel staff!', type: 'success' });
      fetchMyRequests();
      setTimeout(() => { setActiveModal(null); setMessage({ text: '', type: '' }); }, 2000);
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Failed to send request', type: 'error' });
    }
  };

  const closeModal = () => {
    setActiveModal(null);
    setMessage({ text: '', type: '' });
    setRating(5);
    setComment('');
    setServiceNote('');
  };

  return (
    <div className="min-h-screen bg-[#022c22] font-sans text-white px-[5%] py-24 selection:bg-[#E2B13C] selection:text-[#022c22]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#E2B13C]/10 rounded-full blur-[150px]"></div>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/profile')} className="text-white/50 hover:text-[#E2B13C] transition-colors flex items-center gap-3">
              <span>←</span> <span className="text-xs font-black uppercase tracking-widest">Back to Profile</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-serif italic text-[#E2B13C] mr-4">My Stays</h1>
            {user && user.role === 'GUEST' && (
              <button 
                onClick={() => setIsChatOpen(true)}
                className="w-10 h-10 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all relative"
                title="Messages"
              >
                <svg className={`w-4 h-4 transition-colors ${unreadCount > 0 ? 'text-[#E2B13C]' : 'text-white/60 hover:text-[#E2B13C]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                {unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-[#022c22] flex items-center justify-center text-[0.5rem] font-black text-white animate-bounce">
                    {unreadCount}
                  </span>
                ) : (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full border border-[#022c22] animate-pulse"></span>
                )}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-[#E2B13C]">Loading your bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="text-center bg-white/5 border border-white/10 p-16 rounded-3xl">
            <h2 className="text-2xl font-bold mb-4">No Bookings Found</h2>
            <p className="text-white/40 mb-8">You haven't made any reservations yet.</p>
            <button onClick={() => navigate('/rooms')} className="bg-[#E2B13C] text-[#022c22] px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors">
              Explore Rooms
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bookings.map((b) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);

              const checkInDate = new Date(b.checkInDate);
              checkInDate.setHours(0, 0, 0, 0);

              const checkOutDate = new Date(b.checkOutDate);
              checkOutDate.setHours(23, 59, 59, 999); // Chiqib ketish kunining oxirigacha ruxsat beramiz

              const checkInStr = new Date(b.checkInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              const checkOutStr = new Date(b.checkOutDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              const isCurrentlyStaying = b.status === 'confirmed' && today >= checkInDate && today <= checkOutDate;
              const canRate = b.status === 'confirmed' && today >= checkInDate;

              return (
                <div key={b.id} className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden hover:-translate-y-2 transition-transform duration-300 group flex flex-col relative">
                  <div className="h-48 bg-black/40 relative overflow-hidden">
                    <img 
                      src={b.room?.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1542314831-c53cd4b85dda?q=80&w=1000'} 
                      alt="Room" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#022c22] to-transparent"></div>
                    <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
                      <div>
                        <h3 className="text-2xl font-serif italic text-[#E2B13C]">Room {b.room?.roomNumber}</h3>
                        <p className="text-[0.65rem] font-bold uppercase tracking-[3px]">{b.room?.hotel?.name || 'Luxe Hotel'}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[0.6rem] font-black uppercase tracking-widest ${getStatusColor(b.status)}`}>
                        {b.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex-grow flex flex-col">
                    <div className="flex justify-between items-center mb-6 pb-6 border-b border-white/5">
                      <div>
                        <span className="block text-white/40 text-[0.65rem] font-bold uppercase tracking-widest mb-1">Check-in</span>
                        <span className="font-medium text-sm">{checkInStr}</span>
                      </div>
                      <div className="text-center text-white/20">→</div>
                      <div className="text-right">
                        <span className="block text-white/40 text-[0.65rem] font-bold uppercase tracking-widest mb-1">Check-out</span>
                        <span className="font-medium text-sm">{checkOutStr}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mb-8">
                       <span className="text-[0.7rem] font-bold uppercase tracking-widest">Total Price</span>
                       <span className="text-lg font-bold text-[#E2B13C]">${b.totalPrice}</span>
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-3">
                      <button 
                         onClick={() => { setSelectedBooking(b); setActiveModal('service'); }}
                         className={`py-3 rounded-xl text-[0.6rem] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors border ${isCurrentlyStaying ? 'bg-[#033a2d] hover:bg-[#044a3a] text-white border-white/5 cursor-pointer' : 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed'}`}
                         disabled={!isCurrentlyStaying}
                         title={!isCurrentlyStaying ? "Xizmatlarni faqat yashash davrida (Check-in dan keyin) chaqirish mumkin" : "Xizmat chaqirish"}
                      >
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/></svg>
                         Request
                      </button>
                      <button 
                         onClick={() => { setSelectedBooking(b); setActiveModal('rate'); }}
                         className={`py-3 rounded-xl text-[0.6rem] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors border ${canRate ? 'bg-[#E2B13C]/10 text-[#E2B13C] hover:bg-[#E2B13C] hover:text-[#022c22] border-[#E2B13C]/20 cursor-pointer' : 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed'}`}
                         disabled={!canRate}
                         title={!canRate ? "Baho berish uchun xonaga joylashish sanasi yetib kelgan bo'lishi kerak" : "Baho berish"}
                      >
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>
                         Rate Stay
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* My Service Requests Section */}
        {userRequests.length > 0 && (
          <div className="mt-24 animate-fadeIn">
            <h3 className="text-2xl font-serif italic text-white mb-8 border-l-4 border-[#E2B13C] pl-6">Active Service Requests</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userRequests.map(req => (
                <div key={req.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl flex justify-between items-center group hover:bg-white/[0.07] transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#E2B13C]/10 rounded-xl flex items-center justify-center text-lg">💡</div>
                    <div>
                      <h4 className="text-sm font-bold">{req.service?.name}</h4>
                      <p className="text-[0.6rem] text-white/40 uppercase tracking-widest mt-1">Requested {new Date(req.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {req.staff && (
                      <span className="text-[0.55rem] text-white/30 italic">Assigned to: {req.staff.full_name}</span>
                    )}
                    <span className={`px-4 py-1.5 rounded-full text-[0.6rem] font-black uppercase tracking-widest ${
                      req.status === 'completed' ? 'bg-green-500/10 text-green-400' : 
                      req.status === 'processing' ? 'bg-blue-500/10 text-blue-400 animate-pulse' : 
                      req.status === 'cancelled' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
           <div className="bg-[#022c22] border border-[#E2B13C]/30 w-full max-w-md p-8 rounded-3xl shadow-2xl relative">
              <button onClick={closeModal} className="absolute top-6 right-6 text-white/40 hover:text-white text-xl">✕</button>
              
              <h3 className="text-2xl font-serif italic text-[#E2B13C] mb-2">
                 {activeModal === 'rate' ? 'Rate Your Stay' : 'Request a Service'}
              </h3>
              <p className="text-white/40 text-xs mb-8">Room {selectedBooking?.room?.roomNumber}</p>

              {message.text && (
                 <div className={`p-4 rounded-xl mb-6 text-sm ${message.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-[#E2B13C]/10 text-[#E2B13C]'}`}>
                    {message.text}
                 </div>
              )}

              {activeModal === 'rate' ? (
                <div className="space-y-6">
                   <div>
                     <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-3">Overall Rating</label>
                     <div className="flex gap-2">
                       {[1, 2, 3, 4, 5].map(star => (
                         <button key={star} onClick={() => setRating(star)} className="text-3xl focus:outline-none hover:scale-110 transition-transform">
                           <span className={star <= rating ? 'text-[#E2B13C]' : 'text-white/10'}>★</span>
                         </button>
                       ))}
                     </div>
                   </div>
                   <div>
                     <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-3">Share your experience</label>
                     <textarea 
                       value={comment} onChange={e => setComment(e.target.value)}
                       placeholder="How was your stay?"
                       className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#E2B13C] min-h-[100px]"
                     ></textarea>
                   </div>
                   <button onClick={handleRateSubmit} className="w-full bg-[#E2B13C] text-[#022c22] py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors mt-4">
                     Submit Review
                   </button>
                </div>
              ) : (
                <div className="space-y-6">
                    <div>
                      <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-3">Service Type</label>
                      {services.length > 0 ? (
                        <select 
                          value={selectedServiceId} onChange={e => setSelectedServiceId(e.target.value)}
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#E2B13C]"
                        >
                           {services.map(s => (
                             <option key={s.id} value={s.id}>{s.name}</option>
                           ))}
                        </select>
                      ) : (
                        <p className="text-white/40 text-[0.65rem] italic">No services available. Please contact administrator.</p>
                      )}
                    </div>
                   <div>
                     <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-3">Additional Notes</label>
                     <textarea 
                       value={serviceNote} onChange={e => setServiceNote(e.target.value)}
                       placeholder="Any specific requests?"
                       className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#E2B13C] min-h-[100px]"
                     ></textarea>
                   </div>
                   <button onClick={handleServiceSubmit} className="w-full bg-[#E2B13C] text-[#022c22] py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors mt-4">
                     Send Request
                   </button>
                </div>
              )}
           </div>
        </div>
      )}
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />
    </div>
  );
};

export default MyBookings;
