import type { FC } from 'react';
import { Link } from 'react-router-dom';

const NotFound: FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-premium-bg p-[30px] text-center relative overflow-hidden">
      <div className="absolute -top-[10%] -left-[5%] w-[400px] h-[400px] bg-circle-blue rounded-full pointer-events-none z-10"></div>
      <div className="absolute -bottom-[15%] -right-[10%] w-[500px] h-[500px] bg-circle-gold rounded-full pointer-events-none z-10"></div>
      
      <div className="relative z-20 bg-white py-[60px] px-[40px] rounded-[20px] shadow-[0_15px_40px_rgba(26,54,93,0.08)] max-w-[600px] w-full">
        <div className="text-[6rem] sm:text-[8rem] font-black text-transparent bg-clip-text bg-gradient-to-br from-premium-lightBlue to-premium-blue leading-none mb-[10px] tracking-[-2px]">404</div>
        <h1 className="text-[1.5rem] sm:text-[2rem] font-extrabold text-slate-800 mb-[15px]">Room Not Found</h1>
        <p className="text-[1rem] text-slate-500 leading-relaxed mb-[35px]">
          We couldn't find the page you're looking for. It seems this room has 
          not been built yet or the link is incorrect. Return to the lobby to explore our premium suites.
        </p>
        <Link to="/" className="inline-block bg-premium-blue text-white font-semibold text-[1rem] py-[16px] px-[32px] rounded-lg transition-all duration-300 shadow-premium-btn hover:bg-premium-lightBlue hover:-translate-y-[2px] hover:shadow-premium-btn-hover">
          Back to Lobby
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
