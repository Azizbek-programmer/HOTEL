import { useState, useEffect } from 'react';
import type { FC } from 'react';
import roomService from '../../services/room.service';
import type { Room } from '../../services/room.service';
import api from '../../api/axios';

export const AdminRoomsManagement: FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState('');

  // Form Field States
  const [formData, setFormData] = useState<any>({
    id: '', hotelId: '', roomNumber: '', type: 'double', category: 'standard',
    pricePerNight: 100, capacity: 2, beds: 1, tvs: 1, description: '', images: ''
  });

  useEffect(() => {
    fetchRooms();
    fetchHotels();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const data = await roomService.getAll({});
      setRooms(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHotels = async () => {
    try {
      // In case we don't have hotelService, just fetch standard API
      const res = await api.get('/hotels');
      setHotels(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      // API may not exist yet, fallback if needed
    }
  };

  const openCreateModal = () => {
    setIsEditMode(false);
    setFormData({
      id: '', hotelId: hotels.length > 0 ? hotels[0].id : '', roomNumber: '', type: 'double', category: 'standard',
      pricePerNight: 100, capacity: 2, beds: 1, tvs: 0, description: '', images: ''
    });
    setErrorText('');
    setIsModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setIsEditMode(true);
    setFormData({
      id: room.id,
      hotelId: room.hotelId,
      roomNumber: room.roomNumber,
      type: room.type,
      category: room.category,
      pricePerNight: room.pricePerNight,
      capacity: room.capacity,
      beds: room.beds,
      tvs: room.tvs,
      description: room.description || '',
      images: room.images && room.images.length > 0 ? room.images.map(img => img.imageUrl).join(', ') : ''
    });
    setErrorText('');
    setIsModalOpen(true);
  };

  const deleteRoom = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;
    try {
      await api.delete(`/rooms/${id}`);
      fetchRooms();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorText('');

    try {
      // Parse images (comma-separated URL string -> objects)
      const imgs = formData.images
        ? formData.images.split(',').map((url: string, idx: number) => ({ imageUrl: url.trim(), isMain: idx === 0 }))
        : [];

      const payload = {
        hotelId: formData.hotelId,
        roomNumber: formData.roomNumber,
        type: formData.type,
        category: formData.category,
        pricePerNight: Number(formData.pricePerNight),
        capacity: Number(formData.capacity),
        beds: Number(formData.beds),
        tvs: Number(formData.tvs),
        description: formData.description,
        images: imgs
      };

      if (isEditMode) {
        await api.patch(`/rooms/${formData.id}`, payload);
      } else {
        await api.post('/rooms', payload);
      }

      setIsModalOpen(false);
      fetchRooms();
    } catch (err: any) {
      console.error(err);
      setErrorText(err.response?.data?.message || 'Error saving room');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4 sm:gap-0">
        <div>
           <h3 className="text-2xl font-black">Room Master Controls</h3>
           <p className="text-white/40 text-sm mt-1">Manage physical inventory, update pricing, and set categories.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-emerald-500 hover:bg-emerald-400 text-[#020617] px-4 sm:px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[0.7rem] transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
          Add New Room
        </button>
      </div>

      {loading ? (
         <div className="text-emerald-500">Loading room index...</div>
      ) : (
         <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {rooms.map(room => (
              <div key={room.id} className="bg-[#0f172a] border border-white/5 rounded-3xl overflow-hidden group hover:border-emerald-500/30 transition-colors shadow-xl">
                 <div className="h-48 relative bg-black">
                   <img 
                     src={room.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1542314831-c53cd4b85dda'} 
                     alt="Room" 
                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 group-hover:opacity-100" 
                   />
                   <div className="absolute top-4 right-4 flex gap-2">
                     <button onClick={() => openEditModal(room)} className="w-8 h-8 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-emerald-500 hover:text-[#020617] transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg></button>
                     <button onClick={() => deleteRoom(room.id)} className="w-8 h-8 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                   </div>
                   <div className="absolute bottom-4 left-4">
                     <h4 className="text-xl font-black text-white drop-shadow-md">Room {room.roomNumber}</h4>
                     <p className="text-[#E2B13C] text-[0.65rem] font-black uppercase tracking-widest bg-black/80 px-2 py-1 rounded inline-block mt-1 drop-shadow-lg">{room.category}</p>
                   </div>
                 </div>
                 
                 <div className="p-6">
                    <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                       <span className="text-white/40 text-[0.7rem] font-bold uppercase tracking-widest">Base Rate</span>
                       <span className="text-2xl font-black text-emerald-500">${room.pricePerNight}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                       <div className="flex flex-col">
                         <span className="text-white/40 text-[0.6rem] uppercase tracking-widest font-bold">Capacity</span>
                         <span className="font-bold">{room.capacity} Guests</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-white/40 text-[0.6rem] uppercase tracking-widest font-bold">Beds</span>
                         <span className="font-bold">{room.beds} Beds</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-white/40 text-[0.6rem] uppercase tracking-widest font-bold">Condition</span>
                         <span className={`font-bold capitalize ${room.serviceStatus === 'clean' ? 'text-emerald-500' : 'text-amber-500'}`}>{room.serviceStatus}</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-white/40 text-[0.6rem] uppercase tracking-widest font-bold">Lock Status</span>
                         <span className={`font-bold capitalize ${room.status === 'available' ? 'text-emerald-500' : 'text-rose-400'}`}>{room.status}</span>
                       </div>
                    </div>
                 </div>
              </div>
            ))}
         </div>
      )}

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
           <div className="bg-[#0f172a] border border-emerald-500/20 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl p-8 relative shadow-[0_0_50px_rgba(16,185,129,0.1)]">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-white/40 hover:text-red-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>

              <h3 className="text-2xl font-black mb-1">{isEditMode ? 'Edit Configuration' : 'Create Room Entry'}</h3>
              <p className="text-white/40 text-sm mb-6">Modify inventory data. Changes will map directly to the backend database.</p>

              {errorText && <div className="bg-rose-500/10 text-rose-400 p-4 rounded-xl mb-6 font-bold">{errorText}</div>}

              <form onSubmit={handleSubmit} className="space-y-6">
                 {/* Only show hotel selection if creating, or if there are hotels */}
                 {hotels.length > 0 && !isEditMode && (
                   <div>
                     <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Hotel Branch</label>
                     <select value={formData.hotelId} onChange={e => setFormData({...formData, hotelId: e.target.value})} className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white">
                        <option value="" disabled>Select Hotel</option>
                        {hotels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                     </select>
                   </div>
                 )}

                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Room No.</label>
                      <input type="text" value={formData.roomNumber} onChange={e => setFormData({...formData, roomNumber: e.target.value})} required className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white" />
                    </div>
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Base Price</label>
                      <input type="number" value={formData.pricePerNight} onChange={e => setFormData({...formData, pricePerNight: e.target.value})} required className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white" />
                    </div>
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Category</label>
                      <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white">
                        <option value="standard">Standard</option>
                        <option value="family">Family</option>
                        <option value="luxury">Luxury</option>
                        <option value="business">Business</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Type</label>
                      <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white">
                        <option value="single">Single</option>
                        <option value="double">Double</option>
                        <option value="suite">Suite</option>
                      </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Capacity</label>
                      <input type="number" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} required className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white" />
                    </div>
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Beds</label>
                      <input type="number" value={formData.beds} onChange={e => setFormData({...formData, beds: e.target.value})} required className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white" />
                    </div>
                    <div>
                      <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">TVs</label>
                      <input type="number" value={formData.tvs} onChange={e => setFormData({...formData, tvs: e.target.value})} className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white" />
                    </div>
                 </div>

                 <div>
                    <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Description</label>
                    <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white resize-none"></textarea>
                 </div>

                 <div>
                    <label className="text-[0.65rem] font-bold uppercase tracking-widest text-emerald-500 block mb-2">Image URLs (Comma separated)</label>
                    <textarea value={formData.images} onChange={e => setFormData({...formData, images: e.target.value})} rows={2} placeholder="https://image1.jpg, https://image2.jpg" className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none text-white resize-none"></textarea>
                 </div>

                 <div className="pt-4 flex flex-col sm:flex-row gap-4">
                    <button type="submit" disabled={saving} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-[#020617] py-4 rounded-xl font-black uppercase tracking-widest text-[0.8rem] transition-colors disabled:opacity-50">
                       {saving ? 'Syncing with Server...' : (isEditMode ? 'Save Changes' : 'Launch Room')}
                    </button>
                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 border border-white/10 hover:border-white/30 text-white py-4 rounded-xl font-bold uppercase tracking-widest text-[0.8rem] transition-colors w-full sm:w-auto">
                       Cancel
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
