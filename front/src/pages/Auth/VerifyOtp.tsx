import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { authService } from '../../services/auth.service';

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await authService.verifyOtp({ email, otp });
      
      // Auto-login after verification
      if (response.access_token) {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('refresh_token', response.refresh_token);
        await authService.getMe();
      }

      setMessage('Account successfully verified! Redirecting...');
      
      setTimeout(() => {
        navigate('/profile', { replace: true });
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kod noto\'g\'ri kiritildi');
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
            <h1 className="text-[2.2rem] tracking-[2px] mb-[5px] font-extrabold">VERIFICATION</h1>
            <h3 className="text-[1rem] uppercase tracking-[1px] mb-[25px] font-medium opacity-90">HOTEL LUXE</h3>
            <p className="text-[0.85rem] leading-[1.8] opacity-85">
              We prioritize your security. Please enter the verification code sent to your email to complete the registration process.
            </p>
          </div>
          {/* Abstract bezaklar */}
          <div className="absolute -top-[50px] -left-[50px] w-[200px] h-[200px] bg-circle-top rounded-full pointer-events-none"></div>
          <div className="absolute -bottom-[80px] left-[20%] w-[300px] h-[300px] bg-circle-bottom rounded-full pointer-events-none"></div>
        </div>

        {/* O'ng tomon: OTP Forma */}
        <div className="w-auto md:w-[45%] bg-white rounded-t-[20px] md:rounded-[20px] py-[50px] px-[40px] flex items-center justify-center relative m-0 md:m-[15px] shadow-[0_-10px_30px_rgba(0,0,0,0.1)] md:shadow-premium-card z-20">
          <div className="w-full">
            <h2 className="text-[2rem] text-premium-blue mb-[10px] font-extrabold">Verify OTP</h2>
            <p className="text-[0.75rem] text-slate-400 mb-[30px]">Enter the 6-digit code sent to<br/><strong>{email}</strong></p>
            
            {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-5 text-[0.85rem]">{error}</div>}
            {message && <div className="bg-green-100 text-green-600 p-3 rounded-lg mb-5 text-[0.85rem]">{message}</div>}
            
            <form onSubmit={handleSubmit} className="flex flex-col">
              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Security Code</label>
                <input 
                  type="text" 
                  maxLength={6}
                  placeholder="000000"
                  className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-premium-textDark outline-none transition-all duration-300 bg-transparent focus:border-premium-hoverBlue focus:ring-[3px] focus:ring-premium-hoverBlue/10 text-center tracking-[15px] text-[1.5rem] font-bold"
                  required 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>

              <button type="submit" className="bg-premium-blue text-white font-semibold text-[0.9rem] py-[15px] rounded-lg transition-all duration-300 shadow-premium-btn hover:bg-premium-lightBlue hover:-translate-y-[2px] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none mt-[20px]" disabled={loading || otp.length < 6}>
                {loading ? 'Verifying...' : 'Verify Now'}
              </button>
            </form>

            <p className="mt-[25px] text-center text-[0.8rem] text-premium-textMuted">
              Didn't receive code? <Link to="/register" className="text-premium-lightBlue font-bold ml-1">Go back</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VerifyOtp;
