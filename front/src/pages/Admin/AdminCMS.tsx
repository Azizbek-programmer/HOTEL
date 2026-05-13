import { useState, useEffect } from 'react';
import type { FC } from 'react';
import api from '../../api/axios';

export const AdminCMS: FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  const [content, setContent] = useState({
    heroTitle: '', heroSubtitle: '', heroText: '', heroBtn: '', heroImage: '',
    aboutTitle: '', aboutText: '', hotelName: '', footerEmail: '', footerPhone: '',
    navHome: '', navSuites: '', navWellness: '', navBookings: '', heroBtn2: '',
    featureTitle: '', featureDesc: '',
    prestige1Num: '', prestige1Label: '', prestige2Num: '', prestige2Label: '',
    prestige3Num: '', prestige3Label: '', prestige4Num: '', prestige4Label: '',
    wellnessEyebrow: '', wellnessTitle: '', wellnessDesc: '', wellnessImg1: '', wellnessImg2: '',
    service1Title: '', service1Desc: '', service2Title: '', service2Desc: '', wellnessBtn: '',
    conciergeEyebrow: '', conciergeTitle: '', conciergeDesc: '', formBtn: '',
    footerCopyright: '', footerLink1: '', footerLink2: '', footerLink3: '', footerLink4: ''
  });

  useEffect(() => {
    fetchCms();
  }, []);

  const fetchCms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/hotels/cms/content');
      if (res.data) setContent({ ...content, ...res.data });
    } catch (err) {
      console.error('Failed to load CMS', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage('');
      await api.post('/hotels/cms/content', content);
      setMessage('All Content Saved Successfully! Guest UI dynamically updated.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to save content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin w-8 h-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;

  const InputField = ({ label, field, type = 'text', isTextarea = false }: any) => (
    <div className="relative w-full">
      <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#E2B13C]/80 block mb-2">{label}</label>
      {isTextarea ? (
        <textarea 
          value={(content as any)[field] || ''} 
          onChange={e => setContent({...content, [field]: e.target.value})} 
          rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition-colors"
        />
      ) : (
        <input 
          type={type} 
          value={(content as any)[field] || ''} 
          onChange={e => setContent({...content, [field]: e.target.value})}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition-colors"
        />
      )}
    </div>
  );

  return (
    <div className="bg-[#0f172a] border border-white/5 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative max-w-6xl mx-auto h-[80vh] overflow-y-auto custom-scrollbar">
      <div className="mb-10 flex justify-between items-center sticky top-0 bg-[#0f172a]/95 backdrop-blur-xl py-4 z-50 border-b border-white/10">
        <div>
          <span className="text-emerald-500 text-[0.6rem] font-black uppercase tracking-[5px] mb-2 block">CMS Engine</span>
          <h3 className="text-3xl font-black text-white">Guest UI Editor</h3>
        </div>
        <button onClick={handleSave} disabled={saving} className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-[#020617] rounded-xl font-black uppercase tracking-[2px] transition-colors shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50">
          {saving ? 'Syncing...' : 'Publish Live'}
        </button>
      </div>

      {message && <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl font-bold text-sm tracking-wide text-center">{message}</div>}

      <form className="space-y-16">
        {/* Navigation & Global */}
        <div>
          <h4 className="text-emerald-500 font-black tracking-widest uppercase border-b border-white/5 pb-3 mb-6">Global Navigation</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <InputField label="Hotel Name (Logo)" field="hotelName" />
            <InputField label="Nav Link 1" field="navHome" />
            <InputField label="Nav Link 2" field="navSuites" />
            <InputField label="Nav Link 3" field="navWellness" />
            <InputField label="Nav Link 4" field="navBookings" />
          </div>
        </div>

        {/* Hero Section */}
        <div>
          <h4 className="text-emerald-500 font-black tracking-widest uppercase border-b border-white/5 pb-3 mb-6">Home Page: Hero Section</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField label="Eyebrow Subtitle" field="heroSubtitle" />
            <InputField label="Main Headline" field="heroTitle" />
            <div className="md:col-span-2"><InputField label="Hero Description" field="heroText" isTextarea /></div>
            <InputField label="Primary Button" field="heroBtn" />
            <InputField label="Secondary Button" field="heroBtn2" />
            <div className="md:col-span-2"><InputField label="Hero Background Image URL" field="heroImage" /></div>
            <InputField label="Floating Feature Title" field="featureTitle" />
            <InputField label="Floating Feature Desc" field="featureDesc" />
          </div>
        </div>

        {/* Prestige Section */}
        <div>
          <h4 className="text-emerald-500 font-black tracking-widest uppercase border-b border-white/5 pb-3 mb-6">Home Page: Prestige Stats</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InputField label="Stat 1 Number" field="prestige1Num" />
            <InputField label="Stat 1 Label" field="prestige1Label" />
            <InputField label="Stat 2 Number" field="prestige2Num" />
            <InputField label="Stat 2 Label" field="prestige2Label" />
            <InputField label="Stat 3 Number" field="prestige3Num" />
            <InputField label="Stat 3 Label" field="prestige3Label" />
            <InputField label="Stat 4 Number" field="prestige4Num" />
            <InputField label="Stat 4 Label" field="prestige4Label" />
          </div>
        </div>

        {/* Rooms Showcase */}
        <div>
          <h4 className="text-emerald-500 font-black tracking-widest uppercase border-b border-white/5 pb-3 mb-6">Rooms Overview Section</h4>
          <div className="grid grid-cols-1 gap-4">
            <InputField label="Section Title" field="aboutTitle" />
            <InputField label="Section Description" field="aboutText" isTextarea />
          </div>
        </div>

        {/* Wellness Section */}
        <div>
          <h4 className="text-emerald-500 font-black tracking-widest uppercase border-b border-white/5 pb-3 mb-6">Wellness & Dining</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField label="Eyebrow" field="wellnessEyebrow" />
            <InputField label="Title" field="wellnessTitle" />
            <div className="md:col-span-2"><InputField label="Description" field="wellnessDesc" isTextarea /></div>
            <InputField label="Dining Image URL" field="wellnessImg1" />
            <InputField label="Spa Image URL" field="wellnessImg2" />
            <InputField label="Service 1 Title" field="service1Title" />
            <InputField label="Service 1 Desc" field="service1Desc" />
            <InputField label="Service 2 Title" field="service2Title" />
            <InputField label="Service 2 Desc" field="service2Desc" />
            <InputField label="Action Button text" field="wellnessBtn" />
          </div>
        </div>

        {/* Concierge & Contact */}
        <div>
          <h4 className="text-emerald-500 font-black tracking-widest uppercase border-b border-white/5 pb-3 mb-6">Concierge & Footer</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField label="Concierge Eyebrow" field="conciergeEyebrow" />
            <InputField label="Concierge Title" field="conciergeTitle" />
            <div className="md:col-span-2"><InputField label="Concierge Desc" field="conciergeDesc" isTextarea /></div>
            <InputField label="Form Button Text" field="formBtn" />
            <InputField label="Support Email" field="footerEmail" type="email" />
            <InputField label="Support Phone" field="footerPhone" />
            <InputField label="Footer Copyright" field="footerCopyright" />
            <InputField label="Footer Link 1" field="footerLink1" />
            <InputField label="Footer Link 2" field="footerLink2" />
            <InputField label="Footer Link 3" field="footerLink3" />
            <InputField label="Footer Link 4" field="footerLink4" />
          </div>
        </div>
      </form>
    </div>
  );
};
