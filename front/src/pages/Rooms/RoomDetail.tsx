import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import roomService from '../../services/room.service';
import type { Room } from '../../services/room.service';
import reviewService from '../../services/review.service';
import api from '../../api/axios';
import { LiveChat } from '../../components/LiveChat';

const RoomDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [newReview, setNewReview] = useState({ rating: 5, comment: '', type: 'ROOM' as const });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    if (id) fetchRoom();
  }, [id]);

  const fetchRoom = async () => {
    try {
      setLoading(true);
      const data = await roomService.getOne(id!);
      setRoom(data);
      if (data && data.images && data.images.length > 0) {
        const main = data.images.find((img: any) => img.isMain) || data.images[0];
        setActiveImage(main.imageUrl);
      }
    } catch (err) {
      console.error('Failed to fetch room:', err);
      navigate('/rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;
    
    // In a real app, we'd need a confirmed booking ID.
    // For this demo, we'll try to find any confirmed booking from the user or prompt.
    // For now, let's assume we have a way to get a bookingId if we were actually booking.
    alert('Review submission requires a confirmed booking ID. Please complete a stay first!');
  };

  if (loading) return <div className="min-h-screen bg-[#022c22] flex items-center justify-center text-[#E2B13C]">Loading Excellency...</div>;
  if (!room) return null;

  return (
    <div className="min-h-screen bg-[#022c22] text-white pt-32 pb-20 px-6">
      {/* Fixed Header - Distinct and Elegant */}
      <header className="fixed top-0 left-0 w-full z-[100] px-[5%] py-[1.5rem] bg-[#022c22]/80 backdrop-blur-xl border-b border-white/5 flex justify-between items-center transition-all duration-300">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-[45px] h-[45px] border-2 border-[#E2B13C] rounded-xl flex items-center justify-center group-hover:bg-[#E2B13C] transition-all duration-500">
            <span className="text-[#E2B13C] group-hover:text-[#022c22] font-serif italic text-2xl font-bold">L</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-white text-xl tracking-[5px] font-black uppercase leading-none">
              Luxe<span className="text-[#E2B13C]">Hotel</span>
            </h1>
            <span className="text-[#E2B13C]/60 text-[0.55rem] font-bold tracking-[3px] uppercase">Prestige Member</span>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-[4rem] text-white/50 text-[0.7rem] font-black tracking-[4px] uppercase">
          <button onClick={() => navigate('/')} className="hover:text-[#E2B13C] transition-colors">Home</button>
          <button onClick={() => navigate('/rooms')} className="hover:text-[#E2B13C] transition-colors">Suites</button>
          <a href="#spa" className="hover:text-[#E2B13C] transition-colors">Wellness</a>
          <button onClick={() => navigate('/my-bookings')} className="hover:text-[#E2B13C] transition-colors">Bookings</button>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/profile')}
            className="flex items-center gap-4 px-6 py-2.5 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all duration-300 group"
          >
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-white text-[0.65rem] font-black uppercase tracking-widest leading-none mb-1">My Account</span>
              <span className="text-[#E2B13C] text-[0.55rem] font-bold uppercase tracking-tighter">View Profile</span>
            </div>
            <div className="w-10 h-10 bg-[#E2B13C] rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#022c22]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </button>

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
      </header>

      <div className="max-w-[1440px] mx-auto pt-10">
        <Link to="/rooms" className="inline-flex items-center gap-2 text-[#E2B13C] font-black uppercase tracking-widest text-[0.7rem] mb-12 hover:gap-4 transition-all">
          ← Back to Collection
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Gallery */}
          <div className="space-y-6">
            <div className="relative h-[600px] rounded-[3rem] overflow-hidden border border-white/10">
              <img src={activeImage} className="w-full h-full object-cover" alt="Active View" />
              <div className="absolute top-8 left-8">
                <span className="px-6 py-2 bg-black/40 backdrop-blur-xl rounded-full text-[0.7rem] font-bold uppercase tracking-widest">
                  Room {room.roomNumber}
                </span>
              </div>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {room.images.map((img) => (
                <button 
                  key={img.id} 
                  onClick={() => setActiveImage(img.imageUrl)}
                  className={`relative flex-shrink-0 w-32 h-32 rounded-3xl overflow-hidden border-2 transition-all ${activeImage === img.imageUrl ? 'border-[#E2B13C]' : 'border-transparent opacity-50 hover:opacity-100'}`}
                >
                  <img src={img.imageUrl} className="w-full h-full object-cover" alt="Thumbnail" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex justify-between items-start mb-8">
              <div>
                <span className="text-[#E2B13C] text-sm font-black uppercase tracking-[4px] mb-4 block">{room.category} Edition</span>
                <h1 className="text-6xl font-serif italic mb-2">{room.type} Signature</h1>
                <div className="flex items-center gap-3">
                  <div className="flex text-[#E2B13C]">
                    {[1, 2, 3, 4, 5].map(star => (
                      <svg key={star} className={`w-4 h-4 ${star <= Math.round(room.rating) ? 'fill-current' : 'opacity-30'}`} viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-white/40 text-sm">{room.reviewCount} Refined Reviews</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-5xl font-serif italic text-[#E2B13C] block">${room.pricePerNight}</span>
                <span className="text-white/30 text-xs font-bold uppercase tracking-widest">Currency: USD / per night</span>
              </div>
            </div>

            <p className="text-white/60 text-lg leading-relaxed mb-12 border-l-2 border-[#E2B13C]/20 pl-8 italic">
              "{room.description}"
            </p>

            {/* Amenities Grid */}
            <div className="grid grid-cols-2 gap-8 mb-16">
              <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5">
                <p className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-widest mb-4">Space & Bedding</p>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/40 text-sm">Beds</span>
                    <span className="font-bold">{room.beds} King Size</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/40 text-sm">Capacity</span>
                    <span className="font-bold">{room.capacity} Adults Max</span>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5">
                <p className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-widest mb-4">Entertainment</p>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/40 text-sm">Smart TVs</span>
                    <span className="font-bold">{room.tvs} 4K UHD</span>
                  </div>
                   <div className="flex justify-between items-center">
                    <span className="text-white/40 text-sm">Wi-fi</span>
                    <span className="font-bold">Gigabit Fiber</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-6">
              <button 
                onClick={() => navigate(`/checkout/${room.id}`)}
                className="flex-grow bg-[#E2B13C] text-[#022c22] py-6 rounded-3xl font-black uppercase tracking-widest hover:bg-[#c99a2c] transition-all shadow-[0_20px_40px_rgba(226,177,60,0.2)]"
              >
                Reserve This Signature
              </button>
              <button className="w-20 h-20 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center hover:bg-white/10 transition-all">
                <svg className="w-8 h-8 text-[#E2B13C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-32 pt-20 border-t border-white/5">
          <div className="flex justify-between items-end mb-16">
            <div>
              <h2 className="text-4xl font-serif italic text-[#E2B13C] mb-4">Guest Experiences</h2>
              <p className="text-white/40">Verified testimonials from our distinguished guests.</p>
            </div>
            <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[0.7rem] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
              Write a Review
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {room.reviews?.map((review) => (
              <div key={review.id} className="bg-white/5 p-10 rounded-[2.5rem] border border-white/5">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#E2B13C]/20 rounded-2xl flex items-center justify-center">
                      <span className="text-[#E2B13C] font-black">{review.user.full_name[0]}</span>
                    </div>
                    <div>
                      <p className="font-bold">{review.user.full_name}</p>
                      <p className="text-white/30 text-[0.6rem] uppercase tracking-widest font-black">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex text-[#E2B13C]">
                    {[1, 2, 3, 4, 5].map(star => (
                      <svg key={star} className={`w-3 h-3 ${star <= review.rating ? 'fill-current' : 'opacity-30'}`} viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-white/70 italic leading-relaxed">
                  "{review.comment}"
                </p>
                 <div className="mt-8 pt-8 border-t border-white/5 flex items-center gap-2">
                  <span className="text-[0.6rem] uppercase tracking-widest text-emerald-500 font-black">Verified Stay</span>
                  <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                  <span className="text-[0.6rem] uppercase tracking-widest text-white/30">{review.type} Review</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />
    </div>
  );
};

export default RoomDetail;
