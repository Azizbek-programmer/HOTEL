import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { LiveChat } from '../../components/LiveChat';
import { ProfileDining } from '../Profile/ProfileDining';

const Foods: FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    setIsLoaded(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#021f18] text-white font-sans selection:bg-[#E2B13C] selection:text-[#021f18] pt-32 pb-20 px-6">
      {/* Background Decorators */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-[#E2B13C]/5 rounded-full blur-[100px] opacity-70"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] bg-[#033a2d]/40 rounded-full blur-[100px] opacity-70"></div>
      </div>

      {/* Fixed Header */}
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
          <button onClick={() => navigate('/foods')} className="text-[#E2B13C] transition-colors">Dining</button>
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
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/foods'); }} className="text-[#E2B13C]">Dining</button>
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/my-bookings'); }} className="hover:text-[#E2B13C]">Bookings</button>
          <button onClick={() => { setIsMobileMenuOpen(false); navigate('/profile'); }} className="text-[#E2B13C] border border-[#E2B13C] px-8 py-3 rounded-full mt-4">My Account</button>
        </nav>
      </div>

      <div className={`relative z-10 max-w-[1440px] mx-auto transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {/* Render the reusable ProfileDining component */}
        <ProfileDining />
      </div>

      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} onUnreadChange={setUnreadCount} />
    </div>
  );
};

export default Foods;
