import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/auth.service';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await authService.login(formData);
      await authService.getMe();
      navigate('/', { replace: true }); 
      window.location.reload(); 
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login yoki parol noto\'g\'ri');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-premium-bg p-[30px]">
      <div className="w-full max-w-[900px] min-h-[500px] flex flex-col md:flex-row bg-split-gradient rounded-[20px] shadow-premium relative overflow-hidden">
        
        {/* Chap tomon: Brend */}
        <div className="flex-1 py-[50px] px-[40px] text-white flex flex-col justify-center relative z-10">
          <div className="relative z-20">
            <h1 className="text-[2.2rem] tracking-[2px] mb-[5px] font-extrabold">WELCOME BACK</h1>
            <h3 className="text-[1rem] uppercase tracking-[1px] mb-[25px] font-medium opacity-90">HOTEL LUXE</h3>
            <p className="text-[0.85rem] leading-[1.8] opacity-85">
              Experience the pinnacle of hospitality. Your premium gateway to luxury stays and unforgettable memories.
            </p>
          </div>
          <div className="absolute -top-[50px] -left-[50px] w-[200px] h-[200px] bg-circle-top rounded-full"></div>
          <div className="absolute -bottom-[80px] left-[20%] w-[300px] h-[300px] bg-circle-bottom rounded-full"></div>
        </div>

        {/* O'ng tomon: Login Forma */}
        <div className="w-full md:w-[45%] bg-white rounded-t-[20px] md:rounded-[20px] py-[50px] px-[40px] m-0 md:m-[15px] shadow-premium-card z-20">
          <div className="w-full">
            <h2 className="text-[2rem] text-premium-blue mb-[10px] font-extrabold">Login</h2>
            <p className="text-[0.75rem] text-slate-400 mb-[30px]">Welcome back to Prestige</p>
            
            {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-5 text-[0.85rem] font-bold">{error}</div>}
            
            <form onSubmit={handleSubmit} className="flex flex-col">
              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Email Address</label>
                <input 
                  type="email" 
                  className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-[0.9rem] outline-none transition-all focus:border-premium-hoverBlue"
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="relative mb-[20px]">
                <label className="absolute -top-[8px] left-[10px] bg-white px-1 text-[0.7rem] text-premium-textMuted font-semibold z-10">Password</label>
                <div className="relative flex items-center">
                  <input 
                    type={showPassword ? "text" : "password"}
                    className="w-full py-[14px] px-[15px] border border-slate-200 rounded-lg text-[0.9rem] outline-none transition-all focus:border-premium-hoverBlue"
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

              <div className="flex justify-end mb-[25px]">
                <Link to="/forgot-password" size="sm" className="text-[0.75rem] text-premium-lightBlue font-bold hover:underline">
                  Forgot Password?
                </Link>
              </div>

              <button type="submit" className="bg-premium-blue text-white font-semibold text-[0.9rem] py-[15px] rounded-lg shadow-premium-btn hover:bg-premium-lightBlue transition-all" disabled={loading}>
                {loading ? 'Logging in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-[25px] text-center text-[0.8rem] text-premium-textMuted">
              Don't have an account? <Link to="/register" className="text-premium-lightBlue font-bold ml-1">Register</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
