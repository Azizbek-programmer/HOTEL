import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/ToastContainer';

export const ProfileDining: FC = () => {
  const [menu, setMenu] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'MENU' | 'MY_ORDERS'>('MENU');
  const [category, setCategory] = useState<string>('ALL');

  useEffect(() => {
    fetchMenu();
    fetchMyOrders();
  }, []);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const res = await api.get('/food/menu');
      setMenu(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyOrders = async () => {
    try {
      const res = await api.get('/food/orders/me');
      setOrders(res.data);
    } catch (err) {}
  };

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === item.id);
      if (existing) {
        if (existing.quantity >= item.inventoryCount) {
          showToast(`Siz faqat ${item.inventoryCount} ta ${item.name} buyurtma bera olasiz!`, 'error');
          return prev;
        }
        showToast(`${item.name} added to tray!`, 'success');
        return prev.map(p => p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      showToast(`${item.name} added to tray!`, 'success');
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === id);
      if (existing?.quantity === 1) return prev.filter(p => p.id !== id);
      return prev.map(p => p.id === id ? { ...p, quantity: p.quantity - 1 } : p);
    });
  };

  const totalCartPrice = cart.reduce((acc, c) => acc + (c.price * c.quantity), 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    try {
      await api.post('/food/order', {
        items: cart.map(c => ({ id: c.id, quantity: c.quantity }))
      });
      showToast('Order placed successfully! Automatic room charge applied.', 'success');
      setCart([]);
      setActiveTab('MY_ORDERS');
      fetchMyOrders();
      fetchMenu(); // Refresh stock
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to place order', 'error');
    }
  };

  const categories = ['ALL', ...Array.from(new Set(menu.map(m => m.category)))];
  const filteredMenu = category === 'ALL' ? menu : menu.filter(m => m.category === category);

  return (
    <div className="bg-[#022c22]/80 backdrop-blur-xl border border-white/5 p-6 sm:p-10 rounded-[2rem] shadow-xl text-white animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10 pb-6 border-b border-white/5">
        <div>
          <h2 className="text-3xl font-black font-serif tracking-wide text-[#E2B13C]">Dining & Wellness</h2>
          <p className="text-white/40 text-[0.75rem] uppercase tracking-widest mt-2">Gourmet In-Room Experience</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('MENU')} 
            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'MENU' ? 'bg-[#E2B13C] text-[#022c22]' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}
          >
            Menu
          </button>
          <button 
            onClick={() => setActiveTab('MY_ORDERS')} 
            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'MY_ORDERS' ? 'bg-[#E2B13C] text-[#022c22]' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}
          >
            My Orders
          </button>
        </div>
      </div>

      {activeTab === 'MENU' && (
        <div className="flex flex-col lg:flex-row gap-10">
          <div className="w-full lg:w-2/3">
            <div className="flex overflow-x-auto gap-4 pb-4 mb-6 custom-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`flex-shrink-0 px-6 py-2 rounded-xl text-[0.65rem] font-black uppercase tracking-widest transition-all ${category === cat ? 'bg-white/10 text-white border border-white/20' : 'bg-black/20 text-white/40 border border-transparent hover:bg-white/5'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
               <div className="py-20 text-center text-white/30 text-sm">Loading gourmet menu...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredMenu.map(item => {
                  const isOutOfStock = item.inventoryCount <= 0;
                  const cartItem = cart.find(c => c.id === item.id);
                  const isMaxedOut = cartItem && cartItem.quantity >= item.inventoryCount;
                  
                  return (
                  <div key={item.id} className={`bg-black/20 border border-white/5 rounded-2xl overflow-hidden group hover:border-[#E2B13C]/30 transition-all relative ${isOutOfStock ? 'opacity-60 grayscale-[0.8]' : ''}`}>
                    {isOutOfStock && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                        <span className="bg-rose-500 text-white font-black uppercase tracking-[3px] py-2 px-6 rounded border-2 border-rose-900 -rotate-12 scale-110 shadow-2xl backdrop-blur-md">
                          Tugadi
                        </span>
                      </div>
                    )}
                    <div className="h-40 w-full overflow-hidden relative">
                       <img src={item.image || 'https://images.unsplash.com/photo-1544025162-817ab5fcce9c?w=500'} alt={item.name} className={`w-full h-full object-cover transition-transform duration-700 ${!isOutOfStock && 'group-hover:scale-110'}`} />
                       {!isOutOfStock && (
                         <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2 py-1 z-0 rounded text-[0.6rem] font-bold text-white/70 border border-white/10">
                           {item.inventoryCount} left
                         </div>
                       )}
                    </div>
                    <div className="p-5 relative z-20">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-white text-md pr-4">{item.name}</h4>
                        <span className="text-[#E2B13C] font-black font-serif text-lg">${item.price}</span>
                      </div>
                      <p className="text-white/40 text-xs mb-6 h-8 line-clamp-2">{item.description}</p>
                      <button 
                        onClick={() => addToCart(item)}
                        disabled={isOutOfStock || isMaxedOut}
                        className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-[#E2B13C] text-[0.7rem] font-black uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed group-hover:bg-[#E2B13C] group-hover:text-[#022c22] disabled:group-hover:bg-white/5 disabled:group-hover:text-[#E2B13C]"
                      >
                        {isOutOfStock ? 'Unavailable' : isMaxedOut ? 'Max Reached' : 'Add to Tray'}
                      </button>
                    </div>
                  </div>
                )})}
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          <div className="w-full lg:w-1/3">
            <div className="bg-black/30 border border-white/5 rounded-[2rem] p-6 sticky top-24">
              <h3 className="text-xl font-black font-serif mb-6 text-white flex justify-between items-center">
                Your Tray 
                <span className="text-[0.6rem] font-sans font-black bg-[#E2B13C]/20 text-[#E2B13C] px-3 py-1 rounded-full">{cart.reduce((a,c)=>a+c.quantity,0)} Items</span>
              </h3>
              
              <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-4 mb-6">
                {cart.length === 0 ? (
                  <p className="text-white/30 text-sm text-center py-10">Your tray is empty.</p>
                ) : (
                  cart.map(c => (
                    <div key={c.id} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-white">{c.name}</p>
                        <p className="text-[0.65rem] text-[#E2B13C]">${c.price}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-black/40 rounded-lg px-2 py-1">
                        <button onClick={() => removeFromCart(c.id)} className="text-rose-400 font-black text-lg hover:text-rose-300">-</button>
                        <span className="text-xs font-black">{c.quantity}</span>
                        <button onClick={() => addToCart(c)} className="text-emerald-400 font-black text-lg hover:text-emerald-300">+</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-white/10 pt-6">
                <div className="flex justify-between text-sm mb-2 text-white/50">
                  <span>Subtotal</span>
                  <span>${totalCartPrice}</span>
                </div>
                <div className="flex justify-between text-sm mb-6 text-white/50">
                  <span>Room Delivery</span>
                  <span className="text-emerald-400">Complimentary</span>
                </div>
                <div className="flex justify-between text-xl font-black mb-6 text-white">
                  <span>Total</span>
                  <span>${totalCartPrice}</span>
                </div>
                <button 
                  onClick={placeOrder}
                  disabled={cart.length === 0}
                  className="w-full py-4 bg-[#E2B13C] text-[#022c22] rounded-xl font-black text-[0.8rem] uppercase tracking-[3px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#c49a32] transition-colors shadow-[0_0_20px_rgba(226,177,60,0.3)] disabled:shadow-none"
                >
                  Pay & Order Now
                </button>
                <p className="text-center text-[0.55rem] text-white/30 uppercase mt-4">Amount will be charged to your room automatically.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'MY_ORDERS' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <p className="text-white/30 text-center py-20">You have no active or past orders.</p>
          ) : (
            orders.map(order => (
              <div key={order.id} className="bg-black/20 border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-[0.6rem] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full uppercase tracking-widest font-black">
                      {order.status}
                    </span>
                    <span className="text-white/40 text-xs font-mono">{new Date(order.createdAt).toLocaleString()}</span>
                  </div>
                  <h4 className="text-white font-bold text-lg mb-2">Order #{order.id.slice(0, 8).toUpperCase()}</h4>
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((i: any) => (
                      <span key={i.id} className="text-xs bg-white/5 text-white/60 px-3 py-1.5 rounded-lg">
                        {i.quantity}x {i.foodItem.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right w-full md:w-auto">
                  <p className="text-white/40 text-[0.65rem] uppercase tracking-widest mb-1">Total Paid</p>
                  <p className="text-3xl text-[#E2B13C] font-serif italic font-black">${order.totalPrice}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
