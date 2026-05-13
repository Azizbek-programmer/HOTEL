import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/ToastContainer';

export const AdminFoodsManagement: FC = () => {
  const [foods, setFoods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'MAIN',
    inventoryCount: 50,
    isAvailable: true,
    image: ''
  });

  const [userRole, setUserRole] = useState('STAFF');

  useEffect(() => {
    const usr = localStorage.getItem('user');
    if (usr) {
      setUserRole(JSON.parse(usr).role);
    }
  }, []);

  const fetchFoods = async () => {
    try {
      setLoading(true);
      // Calls the /menu endpoint which we updated to return ALL items if STAFF/ADMIN
      const res = await api.get('/food/menu');
      setFoods(res.data);
    } catch (err) {
      showToast('Failed to load foods', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingFood) {
        await api.post(`/food/cms/${editingFood.id}`, formData);
        showToast(userRole === 'STAFF' ? 'Update pending admin approval' : 'Food updated successfully', 'success');
      } else {
        await api.post('/food/cms', formData);
        showToast(userRole === 'STAFF' ? 'Creation pending admin approval' : 'Food created successfully', 'success');
      }
      setModalOpen(false);
      fetchFoods();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Error saving food', 'error');
    }
  };

  const handleDelete = async (id: string, currentStatus: string) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.post(`/food/cms/${id}/delete`);
      showToast(userRole === 'STAFF' ? 'Deletion pending admin approval' : 'Food deleted', 'success');
      fetchFoods();
    } catch (err: any) {
      showToast('Failed to delete food', 'error');
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await api.post(`/food/cms/${id}/approve`);
      showToast('Food action approved', 'success');
      fetchFoods();
    } catch (err: any) {
      showToast('Approval failed', 'error');
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.post(`/food/cms/${id}/reject`);
      showToast('Food action rejected', 'success');
      fetchFoods();
    } catch (err: any) {
      showToast('Rejection failed', 'error');
    }
  };

  const openAddModal = () => {
    setEditingFood(null);
    setFormData({
      name: '', description: '', price: 0, category: 'MAIN', inventoryCount: 50, isAvailable: true, image: ''
    });
    setModalOpen(true);
  };

  const openEditModal = (food: any) => {
    setEditingFood(food);
    setFormData({
      name: food.name,
      description: food.description || '',
      price: food.price,
      category: food.category,
      inventoryCount: food.inventoryCount || 0,
      isAvailable: food.isAvailable,
      image: food.image || ''
    });
    setModalOpen(true);
  };

  if (loading) return <div className="text-center py-10">Loading foods...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Makanan va Ichimliklar</h2>
          <p className="text-sm text-slate-500">Ombordagi qoldiqlar va yangi mahsulotlarni boshqarish</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-indigo-700 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
          Yangi Qo'shish
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 text-sm">
              <th className="p-4 font-semibold text-center w-16">Rasm</th>
              <th className="p-4 font-semibold">Nomi</th>
              <th className="p-4 font-semibold">Turkumi</th>
              <th className="p-4 font-semibold">Narxi</th>
              <th className="p-4 font-semibold">Omborda</th>
              <th className="p-4 font-semibold">Holati</th>
              <th className="p-4 font-semibold text-right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {foods.map(food => {
              const isPending = food.approvalStatus !== 'APPROVED';
              return (
              <tr key={food.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="p-4 text-center">
                  {food.image ? <img src={food.image} alt="" className="w-10 h-10 object-cover rounded shadow-sm mx-auto" /> : '-'}
                </td>
                <td className="p-4 text-sm font-medium text-slate-800 select-all">{food.name}</td>
                <td className="p-4 text-sm text-slate-600">{food.category}</td>
                <td className="p-4 text-sm text-slate-600 font-bold">${food.price}</td>
                <td className="p-4 text-sm text-slate-600">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${food.inventoryCount > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {food.inventoryCount} ta
                  </span>
                </td>
                <td className="p-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${isPending ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                    {food.approvalStatus}
                  </span>
                </td>
                <td className="p-4 text-right flex items-center justify-end gap-2">
                  {(userRole === 'ADMIN' || userRole === 'SUPERADMIN') && isPending && (
                    <>
                      <button onClick={() => handleApprove(food.id)} className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 transition">Approve</button>
                      <button onClick={() => handleReject(food.id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition">Reject</button>
                    </>
                  )}
                  <button onClick={() => openEditModal(food)} className="text-indigo-600 hover:text-indigo-800 p-1 border border-indigo-200 rounded shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                  </button>
                  <button onClick={() => handleDelete(food.id, food.approvalStatus)} className="text-red-600 hover:text-red-800 p-1 border border-red-200 rounded shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </td>
              </tr>
            )})}
            {foods.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">Omborda mahsulotlar yo'q</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">{editingFood ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nomi</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-200 rounded p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Tavsifi</label>
                <textarea rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border border-slate-200 rounded p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Narxi ($)</label>
                  <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} className="w-full border border-slate-200 rounded p-2 text-sm outline-none transition" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Ombor (Soni)</label>
                  <input required type="number" value={formData.inventoryCount} onChange={e => setFormData({...formData, inventoryCount: parseInt(e.target.value, 10)})} className="w-full border border-slate-200 rounded p-2 text-sm outline-none transition" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Turkumi</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-slate-200 rounded p-2 text-sm outline-none">
                    <option value="APPETIZER">Appetizer</option>
                    <option value="MAIN">Main</option>
                    <option value="DESSERT">Dessert</option>
                    <option value="DRINK">Drink</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Sotuvda holati</label>
                  <select value={formData.isAvailable ? 'true' : 'false'} onChange={e => setFormData({...formData, isAvailable: e.target.value === 'true'})} className="w-full border border-slate-200 rounded p-2 text-sm outline-none">
                    <option value="true">Ochiq</option>
                    <option value="false">Yopiq</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Rasm URL</label>
                <input required type="url" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full border border-slate-200 rounded p-2 text-sm outline-none transition" />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-slate-200 text-slate-600 rounded hover:bg-slate-50 text-sm font-medium transition">Bekor qilish</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm font-medium transition">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
