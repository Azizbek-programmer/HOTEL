import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import roomService from '../../services/room.service';
import type { Room } from '../../services/room.service';
import bookingService from '../../services/booking.service';
import paymentService from '../../services/payment.service';
import api from '../../api/axios';

const Checkout: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Default dates: Today and Tomorrow
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [checkIn, setCheckIn] = useState(today.toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState(tomorrow.toISOString().split('T')[0]);
  const [guestName, setGuestName] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  
  // Payment Form State
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  

  useEffect(() => {
    if (id) fetchRoom();
  }, [id]);

  const fetchRoom = async () => {
    try {
      setLoading(true);
      const data = await roomService.getOne(id!);
      setRoom(data);
    } catch (err) {
      console.error('Failed to fetch room:', err);
      navigate('/rooms');
    } finally {
      setLoading(false);
    }
  };

  // Calculate Days and Total
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
  const stayDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  const totalPrice = room ? Number((room.pricePerNight * stayDays).toFixed(2)) : 0;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!room) return;
    
    if (checkInDate >= checkOutDate) {
      setError('Check-out date must be after check-in date');
      return;
    }

    const passportClean = passportNumber.trim().toUpperCase();
    if (!/^[A-Z]{2}\d{7}$/.test(passportClean)) {
      setError('Invalid Passport format. Must be 2 letters followed by 7 digits (e.g., AA1234567).');
      return;
    }

    if (paymentMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Card number must be exactly 16 digits.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        setError('Invalid expiration date format (MM/YY).');
        return;
      }
      if (cvv.length < 3) {
        setError('CVV must be 3 or 4 digits.');
        return;
      }
    }
    
    setProcessing(true);
    setError('');

    try {
      // 1. Create Booking
      const booking = await bookingService.create({
        roomId: room.id,
        checkInDate: new Date(checkIn).toISOString(),
        checkOutDate: new Date(checkOut).toISOString(),
        totalPrice: totalPrice,
        guestName: guestName.trim(),
        passportNumber: passportNumber.trim().toUpperCase()
      });

      // 2. Process Payment (Fake gateway marks it as success automatically in backend)
      const payment = await paymentService.create({
        bookingId: booking.id,
        amount: totalPrice,
        method: paymentMethod
      });

      // Success, go to profile
      navigate('/profile', { state: { message: 'Booking & Payment Successful!' } });
      
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.response?.data?.message || 'Transaction failed. Please try again or check availability.');
      setProcessing(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#022c22] flex items-center justify-center text-[#E2B13C]">Preparing Checkout...</div>;
  if (!room) return null;

  return (
    <div className="min-h-screen bg-[#022c22] text-white pt-32 pb-20 px-6">
      {/* Header Snippet to Keep Context */}
      <header className="fixed top-0 left-0 w-full z-[100] px-[5%] py-[1.5rem] bg-[#022c22]/80 backdrop-blur-xl border-b border-white/5 flex justify-between items-center transition-all duration-300">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-[45px] h-[45px] border-2 border-[#E2B13C] rounded-xl flex items-center justify-center group-hover:bg-[#E2B13C] transition-all duration-500">
            <span className="text-[#E2B13C] group-hover:text-[#022c22] font-serif italic text-2xl font-bold">L</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-white text-xl tracking-[5px] font-black uppercase leading-none">
              Luxe<span className="text-[#E2B13C]">Hotel</span>
            </h1>
          </div>
        </div>
        <button onClick={() => navigate(-1)} className="text-[#E2B13C] text-sm font-bold uppercase tracking-[2px] hover:text-white transition-colors">
          Cancel & Return
        </button>
      </header>

      <div className="max-w-[1200px] mx-auto pt-10 grid grid-cols-1 lg:grid-cols-2 gap-16">
        
        {/* Left Side - Booking Details */}
        <div>
          <h2 className="text-4xl font-serif italic text-[#E2B13C] mb-8">Secure Your Stay</h2>
          
          <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 mb-8">
            <div className="flex gap-6 items-center mb-8 pb-8 border-b border-white/10">
              <img 
                src={room.images?.find((img: { isMain: boolean }) => img.isMain)?.imageUrl || room.images?.[0]?.imageUrl} 
                alt="Room" 
                className="w-32 h-32 rounded-2xl object-cover"
              />
              <div>
                <span className="text-[#E2B13C] text-[0.6rem] font-black uppercase tracking-widest block mb-2">{room.category} Suite</span>
                <h3 className="text-2xl font-bold mb-2">Room {room.roomNumber}</h3>
                <p className="text-white/50 text-sm">{room.capacity} Guests • {room.beds} Beds</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">Full Guest Name *</label>
                  <input 
                    type="text" 
                    placeholder="E.g. John Doe"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#E2B13C]"
                  />
                </div>
                <div>
                  <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">Passport Number *</label>
                  <input 
                    type="text"
                    placeholder="E.g. AA1234567"
                    value={passportNumber}
                    onChange={(e) => setPassportNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9))}
                    required
                    className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#E2B13C] uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">Check-in</label>
                  <input 
                    type="date" 
                    min={today.toISOString().split('T')[0]}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#E2B13C]"
                  />
                </div>
                <div>
                  <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">Check-out</label>
                  <input 
                    type="date"
                    min={checkIn}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#E2B13C]"
                  />
                </div>
              </div>

              <div className="bg-[#011a14] p-6 rounded-xl space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">${room.pricePerNight} × {stayDays} nights</span>
                  <span>${totalPrice}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">Taxes & Fees</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                  <span className="font-bold text-lg">Total</span>
                  <span className="text-2xl font-serif italic text-[#E2B13C]">${totalPrice}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Payment Form */}
        <div>
          <form onSubmit={handleCheckout} className="bg-white/5 border border-white/10 rounded-[2rem] p-8 h-full flex flex-col">
            <h3 className="text-xl font-bold mb-8">Payment Details</h3>
            
            {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm">{error}</div>}

            <div className="flex gap-4 mb-8">
              <button 
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${paymentMethod === 'card' ? 'bg-[#E2B13C] text-[#022c22]' : 'bg-[#033a2d] text-white'}`}
              >
                Credit Card
              </button>
              <button 
                type="button"
                onClick={() => setPaymentMethod('paypal')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${paymentMethod === 'paypal' ? 'bg-[#E2B13C] text-[#022c22]' : 'bg-[#033a2d] text-white'}`}
              >
                PayPal
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="space-y-6 flex-grow">
                <div>
                  <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">Card Number</label>
                  <input 
                    type="text" 
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19))}
                    required
                    className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] tracking-widest font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">Expiration Date</label>
                    <input 
                      type="text" 
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length > 2) {
                          setExpiry(`${val.slice(0, 2)}/${val.slice(2, 4)}`);
                        } else {
                          setExpiry(val);
                        }
                      }}
                      required
                      className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] tracking-widest font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C] block mb-2">CVV</label>
                    <input 
                      type="password" 
                      placeholder="***"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      required
                      className="w-full bg-[#033a2d] border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#E2B13C] tracking-widest font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="flex-grow flex items-center justify-center text-white/50 text-sm">
                You will be redirected to PayPal to complete your purchase safely.
              </div>
            )}

            <button 
              type="submit" 
              disabled={processing}
              className="w-full bg-[#E2B13C] text-[#022c22] py-5 rounded-2xl font-black uppercase tracking-[4px] mt-8 hover:bg-[#c99a2c] transition-colors disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {processing && (
                <svg className="animate-spin h-5 w-5 text-[#022c22]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {processing ? 'Processing...' : `Pay $${totalPrice}`}
            </button>
            <p className="text-center text-white/30 text-[0.6rem] font-bold uppercase tracking-widest mt-4 flex items-center justify-center gap-2">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              Secure 256-bit Encryption
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
