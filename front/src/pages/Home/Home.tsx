import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import AdminDashboard from '../Admin/AdminDashboard';
import StaffDashboard from '../Staff/StaffDashboard';
import { LiveChat } from '../../components/LiveChat';
import roomService from '../../services/room.service';
import { showToast } from '../../components/ToastContainer';
import api from '../../api/axios';

const Home: FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [featuredRooms, setFeaturedRooms] = useState<any[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUser = async () => {
      const savedUser = localStorage.getItem('user');
      const token = localStorage.getItem('access_token');
      
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else if (token) {
        try {
          const data = await authService.getMe();
          setUser(data);
        } catch (err) {
          console.error('Failed to fetch user:', err);
        }
      }
    };
    
    const fetchFeatured = async () => {
      try {
        const data = await roomService.getAll({});
        // Filter out some top ratings or just take 3 random
        setFeaturedRooms(Array.isArray(data) ? data.sort(() => 0.5 - Math.random()).slice(0, 3) : []);
      } catch (err) {
        console.error('Failed to fetch rooms', err);
      }
    };

    fetchUser();
    fetchFeatured();

    if (localStorage.getItem('autoOpenChat') === 'true') {
      localStorage.removeItem('autoOpenChat');
      setTimeout(() => setIsChatOpen(true), 1000); // Small delay to let socket establish
    }
  }, []);

  // If user is Admin or SuperAdmin, show Desktop
  if (user && (user.role === 'ADMIN' || user.role === 'SUPERADMIN')) {
    return <AdminDashboard />;
  }

  // If user is Staff, show Staff Panel
  if (user && user.role === 'STAFF') {
    return <StaffDashboard />;
  }

  return (
    <div className="min-h-screen bg-[#022c22] font-sans selection:bg-[#E2B13C] selection:text-[#022c22] overflow-x-hidden">
      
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

      {/* Hero: Deep Emerald & Saturated Gold Layout */}
      <main className="relative h-screen flex flex-col lg:flex-row overflow-hidden">
        
        {/* Visual Background Decoration */}
        <div className="absolute top-0 right-0 w-[40%] h-full bg-[#033a2d] skew-x-[-15deg] translate-x-[20%] hidden lg:block"></div>

        {/* Content Side */}
        <div className="w-full lg:w-[45%] h-full flex flex-col justify-center px-[8%] relative z-10 pt-[100px] lg:pt-0">
          <div className="animate-fadeInUp">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[#E2B13C] text-[0.9rem] font-black tracking-[8px] uppercase">
                Welcome to Nirvana
              </span>
            </div>
            
            <h2 className="text-[4rem] lg:text-[7rem] leading-[0.9] text-white font-black mb-10 tracking-tighter">
              Pure <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E2B13C] via-[#F4D03F] to-[#E2B13C]">Elegance.</span>
            </h2>
            
            <p className="text-[1.1rem] text-white/50 max-w-[500px] mb-12 leading-relaxed">
              Experience the world's most vibrant resort destination. Where the emerald gardens meet the turquoise ocean in perfect harmony.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6">
              <button 
                onClick={() => navigate('/rooms')}
                className="px-12 py-5 bg-white text-[#022c22] font-black text-[0.8rem] uppercase tracking-[4px] hover:bg-[#E2B13C] transition-all duration-500"
              >
                Book a Suite
              </button>
              <button className="px-12 py-5 bg-transparent border-2 border-white/20 text-white font-black text-[0.8rem] uppercase tracking-[4px] hover:border-[#E2B13C] hover:text-[#E2B13C] transition-all duration-500">
                View Gallery
              </button>
            </div>
          </div>

          {/* Social Links floating left */}
          <div className="absolute left-6 bottom-12 flex flex-col gap-8 hidden lg:flex">
             {['IG', 'TW', 'FB'].map(s => (
               <a key={s} href="#" className="text-white/20 text-[0.6rem] font-black hover:text-[#E2B13C] transition-colors">{s}</a>
             ))}
          </div>
        </div>

        {/* Image Side: Vibrant and Saturated */}
        <div className="w-full lg:w-[55%] h-full relative p-6 lg:p-20 flex items-center justify-center">
          <div className="w-full h-[80%] relative group overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] border-4 border-white/10">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-[4000ms] group-hover:scale-110"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80')" }}
            ></div>
            {/* Vibrant Saturator Overlay */}
            <div className="absolute inset-0 bg-[#E2B13C]/5 group-hover:bg-transparent transition-all duration-500"></div>
          </div>

          {/* Floating Luxury Details */}
          <div className="absolute top-[25%] lg:-left-20 z-20 bg-[#033a2d] p-10 border-l-8 border-[#E2B13C] shadow-2xl max-w-[320px] hidden xl:block animate-fadeInUp">
            <span className="text-[#E2B13C] text-[0.6rem] font-bold tracking-[5px] uppercase mb-4 block">New Feature 2026</span>
            <h4 className="text-white font-black text-2xl mb-4 leading-none">Infinity Sky Pool</h4>
            <p className="text-white/40 text-[0.75rem] leading-relaxed mb-6">
              Suspended 200m above the ocean with 360° panoramic views of the Maldives sunset.
            </p>
            <div className="w-12 h-1 bg-[#E2B13C]"></div>
          </div>
        </div>
      </main>

      {/* Prestige & Achievements Section */}
      <section className="py-24 bg-[#011a14] border-t border-b border-white/5 relative z-30">
        <div className="max-w-[1440px] mx-auto px-[5%] grid grid-cols-2 md:grid-cols-4 gap-12 text-center divide-x divide-white/10">
          <div className="flex flex-col items-center justify-center">
            <h3 className="text-5xl font-serif italic text-[#E2B13C] mb-2">15+</h3>
            <p className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest">Global Awards</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <h3 className="text-5xl font-serif italic text-[#E2B13C] mb-2">5★</h3>
            <p className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest">Forbes Travel Guide</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <h3 className="text-5xl font-serif italic text-[#E2B13C] mb-2">100k</h3>
            <p className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest">Happy Guests</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <h3 className="text-5xl font-serif italic text-[#E2B13C] mb-2">1920</h3>
            <p className="text-white/40 text-[0.6rem] font-black uppercase tracking-widest">Established</p>
          </div>
        </div>
      </section>

      {/* Featured Suites Section */}
      <section className="py-32 bg-[#022c22] relative z-30 px-[5%]">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16">
            <div>
              <span className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-[5px] mb-4 block">The Collection</span>
              <h2 className="text-5xl font-serif italic text-white">Signature Suites</h2>
            </div>
            <button onClick={() => navigate('/rooms')} className="px-8 py-4 border border-white/20 text-white font-bold text-[0.7rem] uppercase tracking-widest hover:border-[#E2B13C] hover:text-[#E2B13C] transition-colors rounded-full mt-6 md:mt-0">
              View All Suites
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredRooms.map((room) => (
              <div key={room.id} className="group cursor-pointer" onClick={() => navigate(`/rooms/${room.id}`)}>
                <div className="relative h-[400px] rounded-[2rem] overflow-hidden mb-6">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>
                  <img src={room.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1590490359683-658d3d23f972'} alt="Room" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                  <div className="absolute bottom-6 left-6 z-20">
                    <p className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-widest mb-1">{room.category} Edition</p>
                    <h4 className="text-2xl text-white font-serif italic">Room {room.roomNumber}</h4>
                  </div>
                </div>
                <div className="flex justify-between items-center px-2">
                  <div className="flex gap-4 text-white/50 text-sm">
                    <span className="flex items-center gap-1"><span className="text-[#E2B13C]">✦</span> {room.beds} Beds</span>
                    <span className="flex items-center gap-1"><span className="text-[#E2B13C]">✦</span> {room.capacity} Guests</span>
                  </div>
                  <p className="text-[#E2B13C] font-bold">${room.pricePerNight} <span className="text-[0.6rem] text-white/30 uppercase tracking-widest">/ Night</span></p>
                </div>
              </div>
            ))}
            {featuredRooms.length === 0 && (
              <div className="col-span-3 text-center text-white/30 py-10">Loading premium collection...</div>
            )}
          </div>
        </div>
      </section>

      {/* World-Class Services */}
      <section id="dining" className="py-32 bg-[#011a14] relative z-30 px-[5%]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="grid grid-cols-2 gap-6 relative">
             <img src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80" alt="Dining" className="rounded-[2rem] w-full h-[300px] object-cover mt-12 shadow-2xl" />
             <img src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80" alt="Spa" className="rounded-[2rem] w-full h-[400px] object-cover shadow-2xl" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#E2B13C] rounded-full flex items-center justify-center p-4 shadow-[0_0_50px_rgba(226,177,60,0.3)]">
                <span className="text-[#022c22] font-black text-center text-[0.6rem] uppercase tracking-widest leading-relaxed">Michelin<br/>Starred</span>
             </div>
          </div>
          <div>
            <span className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-[5px] mb-4 block">Experiences</span>
            <h2 className="text-5xl font-serif italic text-white mb-8">Culinary & Wellness Mastery</h2>
            <p className="text-white/60 leading-relaxed mb-10">
              Immerse yourself in sensory perfection. From our award-winning gastronomic adventures curated by world-renowned chefs, to our holistic sanctuary offering bespoke ancient spa therapies. Every moment is crafted to elevate your spirit.
            </p>
            <div className="space-y-6 mb-10">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full border border-[#E2B13C] flex items-center justify-center shrink-0">
                  <span className="text-[#E2B13C] text-sm">✓</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">The Obsidian Restaurant</h4>
                  <p className="text-white/40 text-sm">7-course tasting menus featuring global contemporary cuisine.</p>
                </div>
              </div>
              <div className="flex items-start gap-4" id="spa">
                <div className="w-10 h-10 rounded-full border border-[#E2B13C] flex items-center justify-center shrink-0">
                  <span className="text-[#E2B13C] text-sm">✓</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">Nirvana Spa Retreat</h4>
                  <p className="text-white/40 text-sm">Thermal pools, Himalayan salt rooms, and gold-leaf facials.</p>
                </div>
              </div>
            </div>
            <button className="px-10 py-4 bg-white/5 border border-white/10 text-white font-bold text-[0.7rem] uppercase tracking-widest hover:bg-white/10 transition-colors rounded-full">
              Explore Amenities
            </button>
          </div>
        </div>
      </section>

      {/* Connect Administration Section */}
      <section className="py-32 bg-[#022c22] relative z-30 px-[5%] overflow-hidden">
        {/* BG Element */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[#033a2d]/50 skew-x-12 translate-x-32 -z-10"></div>
        <div className="max-w-[1200px] mx-auto bg-white/5 border border-white/10 rounded-[3rem] p-10 lg:p-20 flex flex-col md:flex-row gap-16 backdrop-blur-md shadow-2xl">
          <div className="md:w-1/2">
            <span className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-[5px] mb-4 block">Concierge</span>
            <h2 className="text-4xl font-serif italic text-white mb-6">At Your Majestic Service</h2>
            <p className="text-white/60 leading-relaxed mb-10">
              Have a special request, event inquiry, or require private transportation? Our administration team is dedicated to fulfilling your every desire before you even arrive.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4 text-white/80">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-[#E2B13C]">📞</div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-widest text-[#E2B13C] font-bold">Direct Line</p>
                  <p className="font-mono text-lg">+998 90 123 45 67</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-white/80">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-[#E2B13C]">✉</div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-widest text-[#E2B13C] font-bold">VIP Email</p>
                  <p className="font-serif italic text-lg">concierge@luxehotel.com</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="md:w-1/2">
            <form className="flex flex-col gap-6" onSubmit={async (e) => { 
                e.preventDefault(); 
                const form = e.target as HTMLFormElement;
                const fName = form.elements.namedItem('firstName') as HTMLInputElement;
                const lName = form.elements.namedItem('lastName') as HTMLInputElement;
                const email = form.elements.namedItem('email') as HTMLInputElement;
                const textArea = form.elements.namedItem('inquiry') as HTMLTextAreaElement;
                
                if (!textArea.value || !email.value) return;
                
                try {
                  const res = await api.post('/messages/inquiry', {
                     firstName: fName.value || '',
                     lastName: lName.value || '',
                     email: email.value,
                     content: textArea.value
                  });
                  localStorage.setItem('access_token', res.data.access_token);
                  localStorage.setItem('user', JSON.stringify(res.data.user));
                  localStorage.setItem('autoOpenChat', 'true');
                  window.location.reload();
                } catch(err) {
                  console.error(err);
                  showToast("Tizimda xatolik yuz berdi. Iltimos qayta urinib ko'ring.", "error");
                }
              }}>
               <div className="grid grid-cols-2 gap-6">
                 <input name="firstName" type="text" placeholder="First Name" required className="bg-[#011a14] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] text-sm" />
                 <input name="lastName" type="text" placeholder="Last Name" required className="bg-[#011a14] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] text-sm" />
               </div>
               <input name="email" type="email" placeholder="Email Address" required className="bg-[#011a14] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] text-sm" />
               <textarea name="inquiry" placeholder="How may we assist you?" required rows={4} className="bg-[#011a14] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] text-sm resize-none"></textarea>
               <button type="submit" className="bg-[#E2B13C] text-[#022c22] py-4 rounded-xl font-black uppercase tracking-widest hover:bg-[#c99a2c] transition-all">
                  Send Inquiry
               </button>
            </form>
          </div>
        </div>
      </section>

      {/* Modern Footer Section */}
      <footer className="py-20 px-[5%] bg-[#011a14] border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-10 relative z-30">
        <div className="flex flex-col gap-2">
            <h5 className="text-white font-black text-lg tracking-[5px] uppercase">Luxe Resort</h5>
            <p className="text-white/20 text-[0.6rem] font-bold uppercase tracking-[3px]">Part of the Global Heritage Group © 2026</p>
        </div>
        <div className="flex gap-12 text-white/40 text-[0.7rem] font-black uppercase tracking-[3px]">
          <a href="#" className="hover:text-[#E2B13C] transition-colors">Privacy</a>
          <a href="#" className="hover:text-[#E2B13C] transition-colors">Terms</a>
          <a href="#" className="hover:text-[#E2B13C] transition-colors">Career</a>
          <a href="#" className="hover:text-[#E2B13C] transition-colors">Contact</a>
        </div>
      </footer>

      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />
    </div>
  );
};

export default Home;
