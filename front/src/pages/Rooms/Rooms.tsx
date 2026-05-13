import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import roomService from '../../services/room.service';
import type { Room } from '../../services/room.service';
import api from '../../api/axios';
import { LiveChat } from '../../components/LiveChat';

const Rooms: FC = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
  });

  const [user, setUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);


  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'standard', label: 'Standard' },
    { value: 'family', label: 'Family' },
    { value: 'luxury', label: 'Luxury' },
    { value: 'business', label: 'Business' },
  ];

  const statuses = [
    { value: '', label: 'All Availability' },
    { value: 'available', label: 'Available Now' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'maintenance', label: 'In Maintenance' },
  ];

  useEffect(() => {
    fetchRooms();
  }, [filters]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const data = await roomService.getAll(filters);
      setRooms(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMainImage = (room: Room) => {
    const main = room.images.find(img => img.isMain);
    return main ? main.imageUrl : room.images[0]?.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945';
  };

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
          <button onClick={() => navigate('/foods')} className="hover:text-[#E2B13C] transition-colors">Dining</button>
          <button onClick={() => navigate('/my-bookings')} className="hover:text-[#E2B13C] transition-colors">Bookings</button>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/profile')}
            className="hidden sm:flex items-center gap-4 px-6 py-2.5 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all duration-300 group"
          >
            <div className="flex flex-col items-end">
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
              className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all relative"
              title="Messages"
            >
              <svg className={`w-5 h-5 transition-colors ${unreadCount > 0 ? 'text-[#E2B13C]' : 'text-white/60 hover:text-[#E2B13C]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-[3px] border-[#022c22] flex items-center justify-center text-[0.6rem] font-black text-white animate-bounce shadow-[0_0_15px_rgba(244,63,94,0.6)]">
                  {unreadCount}
                </span>
              ) : (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#022c22] animate-pulse"></span>
              )}
            </button>
          )}

          {/* Hamburger Menu for Mobile */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="lg:hidden text-white flex flex-col gap-1.5 focus:outline-none"
          >
            <div className={`w-8 h-[2px] bg-white transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-[8px]' : ''}`}></div>
            <div className={`w-8 h-[2px] bg-[#E2B13C] transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`}></div>
            <div className={`w-8 h-[2px] bg-white transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-[8px]' : ''}`}></div>
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 bg-[#022c22]/95 backdrop-blur-xl z-[90] flex flex-col items-center justify-center transition-all duration-500 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <nav className="flex flex-col gap-10 text-center text-white text-xl font-black tracking-[4px] uppercase">
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/'); }} className="hover:text-[#E2B13C]">Home</button>
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/rooms'); }} className="hover:text-[#E2B13C]">Suites</button>
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/foods'); }} className="hover:text-[#E2B13C]">Dining</button>
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/my-bookings'); }} className="hover:text-[#E2B13C]">Bookings</button>
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/profile'); }} className="text-[#E2B13C] border border-[#E2B13C] px-8 py-3 rounded-full mt-4">My Account</button>
        </nav>
      </div>

      <div className="max-w-[1440px] mx-auto pt-10">
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div className="max-w-2xl">
            <h1 className="text-5xl font-serif italic text-[#E2B13C] mb-6">Signature Suites</h1>
            <p className="text-white/60 text-lg leading-relaxed">
              Experience unparalleled luxury in our carefully curated selection of rooms and suites, designed to provide the ultimate in comfort and style.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[0.7rem] uppercase tracking-widest text-[#E2B13C] font-bold">Category</label>
              <select 
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E2B13C] transition-colors min-w-[180px]"
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value} className="bg-[#022c22]">{cat.label}</option>
                ))}
              </select>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-[0.7rem] uppercase tracking-widest text-[#E2B13C] font-bold">Availability</label>
              <select 
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E2B13C] transition-colors min-w-[180px]"
              >
                {statuses.map(stat => (
                  <option key={stat.value} value={stat.value} className="bg-[#022c22]">{stat.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-[500px] bg-white/5 rounded-3xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.length > 0 ? (
              rooms.map((room) => (
                <div key={room.id} className="group relative bg-[#021f18] rounded-[2.5rem] overflow-hidden hover:-translate-y-3 transition-all duration-500 shadow-2xl shadow-black/50 hover:shadow-[0_30px_60px_rgba(226,177,60,0.08)] border border-white/5 hover:border-[#E2B13C]/30 flex flex-col">
                  {/* Image Container with Inner Margin */}
                  <Link to={`/rooms/${room.id}`} className="block relative h-[320px] overflow-hidden m-3 rounded-[2rem] shadow-inner">
                    <div className="absolute inset-0 bg-gradient-to-t from-[#021f18] via-transparent to-transparent z-10 opacity-80"></div>
                    <img 
                      src={getMainImage(room)} 
                      alt={room.roomNumber}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute top-5 left-5 flex gap-2 z-20">
                       <span className="px-4 py-2 bg-black/50 backdrop-blur-xl rounded-2xl text-[0.6rem] font-black uppercase tracking-widest text-white border border-white/10 shadow-lg">
                        {room.category}
                      </span>
                      {room.status === 'available' ? (
                        <span className="px-4 py-2 bg-emerald-500/20 backdrop-blur-xl border border-emerald-500/30 rounded-2xl text-[0.6rem] font-black uppercase tracking-widest text-emerald-400">
                          Available
                        </span>
                      ) : (
                        <span className="px-4 py-2 bg-rose-500/20 backdrop-blur-xl border border-rose-500/30 rounded-2xl text-[0.6rem] font-black uppercase tracking-widest text-rose-400">
                          {room.status}
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Details Content */}
                  <div className="p-8 pt-4 flex flex-col flex-grow">
                    <div className="flex justify-between items-end mb-6">
                      <Link to={`/rooms/${room.id}`} className="group-hover:text-[#E2B13C] transition-colors">
                        <p className="text-[#E2B13C] text-[0.65rem] font-black uppercase tracking-[4px] mb-2">{room.type} Suite</p>
                        <h3 className="text-3xl font-serif italic mb-1">Room {room.roomNumber}</h3>
                      </Link>
                      <div className="text-right flex flex-col items-end">
                        <p className="text-white text-3xl font-serif italic group-hover:text-[#E2B13C] transition-colors"><span className="text-lg font-sans not-italic text-white/50">$</span>{room.pricePerNight}</p>
                        <p className="text-white/30 text-[0.6rem] uppercase tracking-[3px] font-bold">Per Night</p>
                      </div>
                    </div>

                    {/* Features Badges */}
                    <div className="flex flex-wrap items-center gap-3 mb-8">
                      <div className="flex items-center justify-center gap-2 bg-white/5 px-4 py-2.5 rounded-xl border border-white/5">
                        <svg className="w-4 h-4 text-[#E2B13C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs text-white/80 font-medium">{room.beds} Beds</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 bg-white/5 px-4 py-2.5 rounded-xl border border-white/5">
                        <svg className="w-4 h-4 text-[#E2B13C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 01-9-3.812" />
                        </svg>
                        <span className="text-xs text-white/80 font-medium">{room.capacity} Guests</span>
                      </div>
                      {room.tvs > 0 && <div className="flex items-center justify-center gap-2 bg-white/5 px-4 py-2.5 rounded-xl border border-white/5">
                        <svg className="w-4 h-4 text-[#E2B13C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <rect x="2" y="7" width="20" height="15" rx="2" ry="2" strokeWidth="1.5"></rect>
                          <path d="M17 2l-5 5-5-5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                        </svg>
                        <span className="text-xs text-white/80 font-medium">{room.tvs} TVs</span>
                      </div>}
                    </div>

                    {/* Footer / CTA */}
                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/10">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-bold">{room.rating}</span>
                        <div className="flex text-[#E2B13C]">
                          {[1, 2, 3, 4, 5].map(star => (
                            <svg key={star} className={`w-3.5 h-3.5 ${star <= Math.round(room.rating) ? 'fill-current' : 'opacity-20'}`} viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <span className="text-white/30 text-[0.65rem] font-bold tracking-widest ml-1">({room.reviewCount} REVIEWS)</span>
                      </div>
                      
                      <Link 
                        to={`/rooms/${room.id}`}
                        className="text-[0.65rem] font-black uppercase tracking-[3px] text-white bg-white/5 px-6 py-3 rounded-full group-hover:bg-[#E2B13C] group-hover:text-[#022c22] transition-colors"
                      >
                        Explore
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-xl text-white/40">No rooms found matching your selection.</p>
              </div>
            )}
          </div>
        )}
      </div>
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />
    </div>
  );
};

export default Rooms;
