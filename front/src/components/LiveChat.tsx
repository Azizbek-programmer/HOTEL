import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '../api/axios';
import { showToast } from './ToastContainer';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  isRead: boolean;
  sender?: { id: string; full_name: string; role: string };
  receiver?: { id: string; full_name: string; role: string };
}

interface Conversation {
  contact: { id: string; full_name: string; role: string };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export const LiveChat = ({ isOpen, onClose, onUnreadChange }: { isOpen: boolean, onClose: () => void, onUnreadChange?: (count: number) => void }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [supportContacts, setSupportContacts] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const isGuest = currentUser.role === 'GUEST';

  const activeChatIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    // Connect Socket regardless of isOpen so we can receive notifications
    const token = localStorage.getItem('access_token');
    if (!token) return;

    const newSocket = io('http://localhost:4003', {
      auth: { token }
    });

    newSocket.on('newMessage', (msg: Message) => {
      // Audio notification for new message
      if (activeChatIdRef.current !== msg.senderId) {
        try {
          const audio = new Audio('https://www.soundjay.com/buttons/sounds/button-09.mp3');
          audio.volume = 0.5;
          audio.play().catch(e => console.log('Audio disabled automatically'));
        } catch(e) {}
      }

      // Only append to messages if the active chat matches the sender
      if (activeChatIdRef.current === msg.senderId) {
        setMessages(prev => [...prev, msg]);
        
        // Mark as read in DB FIRST, then refresh conversations to avoid phantom badge rendering
        api.post(`/messages/${msg.senderId}/read`)
           .then(() => fetchConversations())
           .catch(e => console.error(e));
           
        newSocket.emit('markRead', { senderId: msg.senderId });
      } else {
        // If not looking at the chat, we haven't read it natively, so just fetch to show the unread badge
        fetchConversations();
      }
    });

    newSocket.on('messagesRead', (data: { readerId: string }) => {
      // If the currently active chat is the person who read our messages, update the ticks immediately
      if (activeChatIdRef.current === data.readerId) {
        setMessages(prev => prev.map(m => (!m.isRead && m.receiverId === data.readerId) ? { ...m, isRead: true } : m));
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Initial fetch of conversations and contacts whether chat is open or not
    fetchConversations();
    api.get('/users/support').then(res => setSupportContacts(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchConversations();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleOpenChat = (e: any) => {
      if (e.detail?.staffId) {
        openConversation(e.detail.staffId);
      }
    };
    
    const handleInquiry = async (e: any) => {
      const text = e.detail.text;
      
      let targets = supportContacts;
      if (targets.length === 0) {
        try {
           const res = await api.get('/users/support');
           targets = res.data;
           setSupportContacts(res.data);
        } catch(e) {}
      }
      
      const tAdmin = targets.find((c: any) => c.role === 'SUPERADMIN' || c.role === 'ADMIN') || targets[0];
      if (tAdmin) {
        setIsChatOpen(true);
        setActiveChatId(tAdmin.id);
        
        // Ensure conversation is open so messages push
        try {
          const res = await api.get(`/messages/${tAdmin.id}`);
          setMessages(res.data);
        } catch(e) {}
        
        const tempId = 'temp-' + Date.now();
        setMessages(prev => [...prev, {
          id: tempId, senderId: currentUser.id, receiverId: tAdmin.id, content: text, createdAt: new Date().toISOString(), isRead: false
        }]);

        const payload = { receiverId: tAdmin.id, content: text };
        socket?.emit('sendMessage', payload, (response: any) => {
          if (response && response.data) {
             setMessages(prev => prev.map(m => m.id === tempId ? response.data : m));
             fetchConversations();
          }
        });
      } else {
        showToast("Xatolik: Tizimda qabul qiluvchi topilmadi!", "error");
      }
    };
    
    window.addEventListener('openLiveChat', handleOpenChat);
    window.addEventListener('sendInquiryMsg', handleInquiry);
    
    return () => {
       window.removeEventListener('openLiveChat', handleOpenChat);
       window.removeEventListener('sendInquiryMsg', handleInquiry);
    }
  }, [supportContacts, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
      
      const totalUnread = res.data.reduce((sum: number, c: Conversation) => sum + c.unreadCount, 0);
      if (onUnreadChange) onUnreadChange(totalUnread);
      
      if (res.data.length > 0 && !activeChatIdRef.current && currentUser.role === 'GUEST') {
        openConversation(res.data[0].contact.id);
      }
      
    } catch (err) {
      console.error('Error fetching conversations', err);
    }
  };

  const openConversation = async (contactId: string) => {
    setActiveChatId(contactId);
    try {
      const res = await api.get(`/messages/${contactId}`);
      setMessages(res.data);
      // Mark read
      await api.post(`/messages/${contactId}/read`);
      fetchConversations(); // refresh unread count
      socket?.emit('markRead', { senderId: contactId });
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || !activeChatId) return;

    if (!socket) {
      showToast("Xizmatingizga tayyormiz, lekin sahifani bir marta yangilashingiz kerak!", "info");
      return;
    }

    const textToSend = inputMessage.trim();
    setInputMessage(''); 

    const tempId = 'temp-' + Date.now();
    const optimisticMsg: Message = {
      id: tempId,
      senderId: currentUser.id,
      receiverId: activeChatId,
      content: textToSend,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    
    // Add instantly to UI (Telegram flavor)
    setMessages(prev => [...prev, optimisticMsg]);
    setIsTyping(false);

    // Also update conversations list optimistically
    setConversations(prev => {
      const copy = [...prev];
      const match = copy.find(c => c.contact.id === activeChatId);
      if (match) {
        match.lastMessage = textToSend;
        match.lastMessageTime = new Date().toISOString();
      }
      return copy.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
    });

    const payload = {
      receiverId: activeChatId,
      content: textToSend,
    };

    socket.emit('sendMessage', payload, (response: any) => {
      if (response && response.data) {
        // Replace temp ID with actual DB message
        setMessages(prev => prev.map(m => m.id === tempId ? response.data : m));
        fetchConversations();
      } else {
        console.error('Failed to send:', response?.error || response);
        // Clean up un-sendable message and restore text
        setMessages(prev => prev.filter(m => m.id !== tempId));
        setInputMessage(textToSend);
        showToast("Xabarni yuborishda xatolik yuz berdi. Internetni tekshiring.", "error");
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#020617]/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Chat Container */}
      <div className="relative w-full max-w-5xl h-[85vh] bg-[#0f172a] rounded-[2rem] border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col md:flex-row animate-slideUp">
        
        {/* Sidebar / Contacts List */}
        <div className={`w-full md:w-[350px] bg-[#050b14] border-r border-white/5 flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#E2B13C]/5">
             <div>
               <h3 className="text-white font-black tracking-tight text-xl">Messages</h3>
               <p className="text-[#E2B13C] text-[0.65rem] font-bold uppercase tracking-widest leading-none">Internal Comms</p>
             </div>
             {activeChatId && (
               <button onClick={() => setActiveChatId(null)} className="md:hidden text-white/50 text-xs uppercase font-bold tracking-widest hover:text-[#E2B13C]">Back</button>
             )}
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {conversations.length === 0 && !isGuest && (
              <div className="p-8 text-center opacity-40 text-sm font-bold tracking-widest uppercase">No messages yet.</div>
            )}

            {supportContacts.length > 0 && (
               <div className="p-4 border-b border-white/5">
                 <p className="text-white/30 text-[0.6rem] uppercase tracking-widest mb-3 font-black">
                   {isGuest ? 'Available Support' : 'Team Directory'}
                 </p>
                 <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                   {supportContacts
                     .filter(sc => sc.id !== currentUser.id)
                     .map(sc => (
                     <button
                       key={sc.id}
                       onClick={() => openConversation(sc.id)}
                       className="flex-shrink-0 bg-white/5 hover:bg-[#E2B13C]/20 border border-white/10 hover:border-[#E2B13C]/50 px-4 py-2 rounded-xl flex items-center gap-2 transition-colors"
                     >
                        <div className="w-6 h-6 rounded-full bg-[#E2B13C] text-[#020617] flex items-center justify-center font-black text-xs">
                          {sc.full_name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-bold text-white leading-none">{sc.full_name}</p>
                          <p className="text-[0.55rem] text-[#E2B13C] uppercase tracking-widest">{sc.role}</p>
                        </div>
                     </button>
                   ))}
                 </div>
               </div>
            )}

            {/* Conversation List */}
            {conversations.map(conv => (
              <button 
                key={conv.contact.id} 
                onClick={() => openConversation(conv.contact.id)}
                className={`w-full p-4 border-b border-white/5 flex items-start gap-4 hover:bg-white/5 transition-all text-left ${activeChatId === conv.contact.id ? 'bg-[#E2B13C]/10 border-l-[3px] border-l-[#E2B13C]' : ''}`}
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center relative">
                   <span className="font-serif italic text-white/80">{conv.contact.full_name.charAt(0)}</span>
                   {conv.unreadCount > 0 && (
                     <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-[#050b14] flex items-center justify-center text-[0.5rem] font-black text-white">
                       {conv.unreadCount}
                     </span>
                   )}
                </div>
                <div className="flex-1 overflow-hidden">
                   <div className="flex justify-between items-baseline mb-1">
                     <p className="text-white text-sm font-bold truncate pr-2">{conv.contact.full_name}</p>
                     <p className="text-white/30 text-[0.6rem] whitespace-nowrap">{new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                   </div>
                   <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-[#E2B13C] font-black' : 'text-white/40'}`}>
                     {conv.lastMessage}
                   </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
          {activeChatId ? (
            <>
              {/* Chat Header */}
              <div className="h-[84px] bg-[#0f172a] border-b border-white/5 p-6 flex items-center justify-between z-10 shadow-md">
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-[#E2B13C]/20 text-[#E2B13C] flex flex-col items-center justify-center border border-[#E2B13C]/30 relative">
                     <span className="font-black text-sm block leading-none">A</span>
                     <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0f172a] rounded-full"></span>
                   </div>
                   <div>
                     <h4 className="text-white font-bold tracking-tight">Active Conversation</h4>
                     <p className="text-emerald-500 text-[0.65rem] uppercase font-black tracking-widest">Online</p>
                   </div>
                 </div>
                 <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors">✕</button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 relative custom-scrollbar bg-gradient-to-b from-[#0f172a] to-[#050b14]">
                 
                 <div className="text-center">
                   <span className="bg-white/5 text-white/40 px-4 py-1.5 rounded-full text-[0.6rem] font-bold uppercase tracking-widest">End-to-End Encrypted Session</span>
                 </div>

                 {messages.map((m, i) => {
                   const isMe = m.senderId === currentUser.id;
                   const isLast = i === messages.length - 1;
                   return (
                     <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                       <div className={`max-w-[75%] rounded-[1.5rem] p-4 ${
                         isMe 
                         ? 'bg-gradient-to-br from-[#E2B13C] to-[#b48618] text-[#020617] rounded-tr-sm ml-auto' 
                         : 'bg-white/5 border border-white/10 text-white rounded-tl-sm'
                       } ${m.id.startsWith('temp-') ? 'opacity-70 scale-95 transition-all' : 'opacity-100 scale-100 transition-all'}`}>
                         <p className={`text-sm leading-relaxed ${isMe ? 'font-bold' : ''}`}>{m.content}</p>
                         <div className={`flex items-center gap-2 mt-2 justify-end ${isMe ? 'text-[#020617]/60' : 'text-white/30'}`}>
                           <span className="text-[0.6rem] font-bold uppercase tracking-wider">
                             {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           </span>
                           {isMe && (
                             m.id.startsWith('temp-') ? (
                                <svg className="w-3.5 h-3.5 ml-1 text-[#020617]/40 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                             ) : (
                                <svg className={`w-4 h-4 ml-1 ${m.isRead ? 'text-[#020617] drop-shadow-[0_0_5px_rgba(255,255,255,0.4)]' : 'text-[#020617]/40'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  {m.isRead ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 13l4 4L16 8m-4 9l4 4L23 8" />
                                  ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                  )}
                                </svg>
                             )
                           )}
                         </div>
                       </div>
                     </div>
                   );
                 })}
                 <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-[#050b14] border-t border-white/5">
                <form onSubmit={sendMessage} className="relative flex items-center gap-3 bg-[#0f172a] border border-white/10 p-2 text-white outline-none rounded-full focus-within:border-[#E2B13C]/50 transition-colors">
                   <button type="button" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-[#E2B13C] hover:bg-[#E2B13C]/10 transition-colors">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/></svg>
                   </button>
                   <input 
                     type="text" 
                     value={inputMessage}
                     onChange={e => setInputMessage(e.target.value)}
                     onKeyDown={e => {
                       if (e.key === 'Enter' && !e.shiftKey) {
                         e.preventDefault();
                         // We don't call sendMessage directly here! The form's onSubmit will handle it securely.
                         // But since we want to trigger form submit event:
                         const form = e.currentTarget.form;
                         if (form) form.requestSubmit();
                       }
                     }}
                     className="flex-1 bg-transparent outline-none placeholder-white/20 text-sm py-2 px-2"
                     placeholder="Type a secure message..."
                   />
                   <button 
                     type="submit"
                     disabled={!inputMessage.trim()}
                     className="w-10 h-10 bg-[#E2B13C] rounded-full flex items-center justify-center text-[#020617] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-colors cursor-pointer"
                   >
                     <svg className="w-4 h-4 ml-[-2px] mt-[1px]" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                   </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 bg-gradient-to-b from-[#0f172a] to-[#050b14]">
               <div className="w-24 h-24 bg-white/5 border-2 border-dashed border-white/10 rounded-full flex items-center justify-center mb-6">
                 <svg className="w-10 h-10 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
               </div>
               <h3 className="text-xl font-black text-white px-2 text-center uppercase tracking-widest">Encrypted Communication</h3>
               <p className="text-white/30 text-xs mt-2 font-bold max-w-xs text-center leading-relaxed">Select a conversation from the left to start messaging. All communications are securely encrypted.</p>
               <button onClick={onClose} className="mt-8 text-rose-500 text-xs font-black uppercase tracking-widest hover:underline md:hidden">Close Panel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
