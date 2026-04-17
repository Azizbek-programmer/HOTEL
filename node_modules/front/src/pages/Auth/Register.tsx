import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/auth.service';

const Register = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      await authService.register(formData);
      setMessage('Registration successful! Sending OTP...');
      
      setTimeout(() => {
        navigate('/verify-otp', { state: { email: formData.email }, replace: true });
      }, 2500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ro\'yxatdan o\'tishda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-premium-bg p-[30px]">
      <div className="w-full max-w-[900px] min-h-[500px] flex flex-col md:flex-row bg-split-gradient rounded-[20px] shadow-premium relative overflow-hidden h-auto">
        
        {/* Chap tomon: Brend / Ma'lumot */}
        <div className="flex-1 py-[40px] px-[20px] md:py-[50px] md:px-[40px] text-white flex flex-col justify-center text-center md:text-left relative z-10">
          <div className="relative z-20">
            <h1 className="text-[2.2rem] tracking-[2px] mb-[5px] font-extrabold">JOIN NOW</h1>
            <h3 className="text-[1rem] uppercase tracking-[1px] mb-[25px] font-medium opacity-90">HOTEL LUXE</h3>
            <p className="text-[0.85rem] leading-[1.8] opacity-85">
              Create an account to experience the pinnacle of luxury and comfort. Manage your premium hotel bookings and unlock exclusive membership rewards today.
            </p>
          </div>
          {/* Abstract bezaklar */}
          <div className="absolute -top-[50px] -left-[50px] w-[200px] h-[200px] bg-circle-top rounded-full pointer-events-none"></div>
          <div className="absolute -bottom-[80px] left-[20%] w-[300px] h-[300px] bg-circle-bottom rounded-full pointer-events-none"></div>
        </div>

        {/* O'ng tomon: Login Forma */}
        <div className="w-auto md:w-[45%] bg-white rounded-t-[20px] md:rounded-[20px] py-[50px] px-[40px] flex items-center justify-center relative m-0 md:m-[15px] shadow-[0_-10px_30px_rgba(0,0,0,0.1)] md:shadow-premium-card z-20">
          <div className="w-full">
            <h2 className="text-[2rem] text-premium-blue mb-[10px] font-extrabold">Sign up</h2>
            <p className="text-[0.75rem] text-slate-400 mb-[30px]">Enter your details to create a new account.</p>
            
            {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-5 text-[0.85rem]">{error}</div>}
            {message && <div className="bg-green-100 text-green-600 p-3 rounded-lg mb-5 text-[0.85rem]">{message}</div>}
            
            <form onSubmit={handleSubmit} className="flex flex-col">
              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Full Name</label>
                <input 
                  type="text" 
                  className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-[0.9rem] text-premium-textDark outline-none transition-all duration-300 bg-transparent focus:border-premium-hoverBlue focus:ring-[3px] focus:ring-premium-hoverBlue/10"
                  required 
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                />
              </div>

              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Email Address</label>
                <input 
                  type="email" 
                  className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-[0.9rem] text-premium-textDark outline-none transition-all duration-300 bg-transparent focus:border-premium-hoverBlue focus:ring-[3px] focus:ring-premium-hoverBlue/10"
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Phone Number</label>
                <input 
                  type="text" 
                  className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-[0.9rem] text-premium-textDark outline-none transition-all duration-300 bg-transparent focus:border-premium-hoverBlue focus:ring-[3px] focus:ring-premium-hoverBlue/10"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>

              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Password</label>
                <div className="relative flex items-center">
                  <input 
                    type={showPassword ? "text" : "password"}
                    className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-[0.9rem] text-premium-textDark outline-none transition-all duration-300 bg-transparent focus:border-premium-hoverBlue focus:ring-[3px] focus:ring-premium-hoverBlue/10"
                    required 
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                  <button 
                    type="button" 
                    className="absolute right-[15px] text-[0.75rem] font-bold text-premium-lightBlue" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              <button type="submit" className="bg-premium-blue text-white font-semibold text-[0.9rem] py-[15px] rounded-lg transition-all duration-300 shadow-premium-btn hover:bg-premium-lightBlue hover:-translate-y-[2px] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none mt-[10px]" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="mt-[25px] text-center text-[0.8rem] text-premium-textMuted">
              Already have an account? <Link to="/login" className="text-premium-lightBlue font-bold ml-1">Sign in</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;
