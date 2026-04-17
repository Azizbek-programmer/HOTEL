import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import type { FC } from 'react';

const Home: FC = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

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
          <a href="#rooms" className="hover:text-[#E2B13C] transition-colors">Suites</a>
          <a href="#dining" className="hover:text-[#E2B13C] transition-colors">Cuisine</a>
          <a href="#spa" className="hover:text-[#E2B13C] transition-colors">Wellness</a>
          <a href="#booking" className="hover:text-[#E2B13C] transition-colors">Bookings</a>
        </nav>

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
      </header>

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
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E2B13C] visually via-[#F4D03F] to-[#E2B13C]">Elegance.</span>
            </h2>
            
            <p className="text-[1.1rem] text-white/50 max-w-[500px] mb-12 leading-relaxed">
              Experience the world's most vibrant resort destination. Where the emerald gardens meet the turquoise ocean in perfect harmony.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6">
              <button className="px-12 py-5 bg-white text-[#022c22] font-black text-[0.8rem] uppercase tracking-[4px] hover:bg-[#E2B13C] transition-all duration-500">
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
    </div>
  );
};

export default Home;
