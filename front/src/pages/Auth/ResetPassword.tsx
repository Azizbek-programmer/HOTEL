import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { authService } from '../../services/auth.service';

const ResetPassword = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    otp: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      const response = await authService.resetPassword(formData);
      setMessage(response.message || 'Password successfull reset! Redirecting to Login...');
      
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kod xato yoki ma\'lumotlar yetarli emas');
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
            <h1 className="text-[2.2rem] tracking-[2px] mb-[5px] font-extrabold">NEW</h1>
            <h3 className="text-[1rem] uppercase tracking-[1px] mb-[25px] font-medium opacity-90">CREDENTIALS</h3>
            <p className="text-[0.85rem] leading-[1.8] opacity-85">
              Enter the 6-digit code sent to your email and choose a strong new password to secure your account.
            </p>
          </div>
          <div className="absolute -top-[50px] -left-[50px] w-[200px] h-[200px] bg-circle-top rounded-full pointer-events-none"></div>
          <div className="absolute -bottom-[80px] left-[20%] w-[300px] h-[300px] bg-circle-bottom rounded-full pointer-events-none"></div>
        </div>

        {/* O'ng tomon: Forma */}
        <div className="w-auto md:w-[45%] bg-white rounded-t-[20px] md:rounded-[20px] py-[30px] px-[40px] flex items-center justify-center relative m-0 md:m-[15px] shadow-[0_-10px_30px_rgba(0,0,0,0.1)] md:shadow-premium-card z-20">
          <div className="w-full">
            <h2 className="text-[1.8rem] text-premium-blue mb-[10px] font-extrabold">Finalize</h2>
            
            {error && <div className="bg-red-100 text-red-600 p-2 rounded-lg mb-4 text-[0.75rem]">{error}</div>}
            {message && <div className="bg-green-100 text-green-600 p-2 rounded-lg mb-4 text-[0.75rem]">{message}</div>}
            
            <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
              <div className="relative">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Email</label>
                <input 
                  type="email" 
                  className="w-full py-[10px] px-[15px] border border-slate-200 rounded-lg text-[0.85rem] text-premium-textDark outline-none bg-transparent"
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="relative">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">OTP Code</label>
                <input 
                  type="text" 
                  maxLength={6}
                  className="w-full py-[10px] px-[15px] border border-slate-200 rounded-lg text-[0.85rem] text-premium-textDark outline-none bg-transparent tracking-[5px] text-center font-bold"
                  required 
                  value={formData.otp}
                  onChange={(e) => setFormData({...formData, otp: e.target.value})}
                  placeholder="000000"
                />
              </div>

              <div className="relative">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">New Password</label>
                <input 
                  type={showPassword ? "text" : "password"}
                  className="w-full py-[10px] px-[15px] border border-slate-200 rounded-lg text-[0.85rem] text-premium-textDark outline-none bg-transparent"
                  required 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>

              <div className="relative">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Confirm Password</label>
                <div className="relative flex items-center">
                  <input 
                    type={showPassword ? "text" : "password"}
                    className="w-full py-[10px] px-[15px] border border-slate-200 rounded-lg text-[0.85rem] text-premium-textDark outline-none bg-transparent"
                    required 
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                  <button 
                    type="button" 
                    className="absolute right-[10px] text-[0.6rem] font-bold text-premium-lightBlue" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              <button type="submit" className="bg-premium-blue text-white font-semibold text-[0.9rem] py-[12px] rounded-lg transition-all duration-300 shadow-premium-btn hover:bg-premium-lightBlue disabled:bg-slate-400" disabled={loading}>
                {loading ? 'Updating...' : 'Reset Password'}
              </button>
            </form>

            <p className="mt-[20px] text-center text-[0.75rem] text-premium-textMuted">
              Back to <Link to="/login" className="text-premium-lightBlue font-bold ml-1">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
