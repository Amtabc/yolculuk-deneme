"use client";

import React, { useState, useEffect } from 'react';
import { 
  MapPin, Calendar, Clock, Users, Search, Filter, 
  MessageSquare, User, Moon, Sun, Share2, Heart, 
  Send, Plus, Navigation, ChevronRight, Bell, Compass
} from 'lucide-react';

// Örnek İlan Verileri
const INITIAL_RIDES = [
  {
    id: 1,
    driver: { name: "Ahmet Sara", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80", rating: 4.9 },
    from: "İstanbul",
    to: "Ankara",
    date: "18 Haziran 2026",
    time: "08:30",
    price: 350,
    seats: 3,
    description: "Bagajda yer var, sigara içilmez. Keyifli bir yolculuk olsun.",
    likes: 12,
    comments: 2
  },
  {
    id: 2,
    driver: { name: "Mehmet Yılmaz", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&h=100&q=80", rating: 4.7 },
    from: "İzmir",
    to: "Bursa",
    date: "19 Haziran 2026",
    time: "14:00",
    price: 280,
    seats: 2,
    description: "Müzik listem geniş, sohbeti severim. Klima açık olacak.",
    likes: 8,
    comments: 1
  }
];

export default function Page() {
  const [rides, setRides] = useState(INITIAL_RIDES);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('kesfet'); // 'kesfet', 'ilan-ver', 'mesajlar'
  
  // Arama ve Filtreleme State'leri
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  
  // Yeni İlan State'leri
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newSeats, setNewSeats] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Mesajlaşma State'leri
  const [selectedChat, setSelectedChat] = useState<number | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, rideId: 1, sender: 'Mehmet', text: "Selam Ahmet, bagaj durumu nedir?", time: "10:15" },
    { id: 2, rideId: 1, sender: 'Siz', text: "Selam! Büyük bir bavul alabilirim, yerimiz geniş.", time: "10:18" }
  ]);

  // Sayfa İlk Yüklendiğinde Tema Kontrolü
  useEffect(() => {
    const savedTheme = localStorage.getItem('tema');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  // Tema Değiştirme Fonksiyonu
  const toggleTheme = () => {
    const yeniTema = !darkMode;
    setDarkMode(yeniTema);
    localStorage.setItem('tema', yeniTema ? 'dark' : 'light');
  };

  // Yeni İlan Ekleme
  const handleCreateRide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFrom || !newTo || !newPrice) return;

    const newRide = {
      id: rides.length + 1,
      driver: {
        name: "Ahmet Sara",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80",
        rating: 5.0
      },
      from: newFrom,
      to: newTo,
      date: newDate || "Bugün",
      time: newTime || "12:00",
      price: Number(newPrice),
      seats: Number(newSeats) || 4,
      description: newDesc || "Detay belirtilmedi.",
      likes: 0,
      comments: 0
    };

    setRides([newRide, ...rides]);
    // Formu temizle ve Keşfet sayfasına dön
    setNewFrom(''); setNewTo(''); setNewDate(''); setNewTime(''); setNewPrice(''); setNewSeats(''); setNewDesc('');
    setActiveTab('kesfet');
  };

  // Mesaj Gönderme
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg = {
      id: messages.length + 1,
      rideId: selectedChat || 1,
      sender: 'Siz',
      text: chatInput,
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMsg]);
    setChatInput('');
  };

  // İlan Beğenme
  const handleLike = (id: number) => {
    setRides(rides.map(ride => ride.id === id ? { ...ride, likes: ride.likes + 1 } : ride));
  };

  // Filtreleme Mantığı
  const filteredRides = rides.filter(ride => 
    ride.from.toLowerCase().includes(searchFrom.toLowerCase()) &&
    ride.to.toLowerCase().includes(searchTo.toLowerCase())
  );

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'bg-[#121212] text-white' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* ÜST BAR (HEADER) */}
      <header className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${darkMode ? 'bg-[#1e1e1e]/90 border-zinc-800' : 'bg-white/90 border-gray-200'}`}>
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('kesfet')}>
            <Navigation className="w-6 h-6 text-indigo-600 animate-pulse" />
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Yolculuk.co
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-all ${darkMode ? 'bg-zinc-800 text-yellow-400 hover:bg-zinc-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-indigo-500">
              <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80" alt="Profil" />
            </div>
          </div>
        </div>
      </header>

      {/* ANA İÇERİK ALANI */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-24">
        
        {/* AKTİF SEKME: KEŞFET */}
        {activeTab === 'kesfet' && (
          <div className="space-y-6">
            {/* Arama Paneli */}
            <div className={`p-4 rounded-2xl shadow-sm border transition-colors ${darkMode ? 'bg-[#1e1e1e] border-zinc-800' : 'bg-white border-gray-100'}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Nereden?" 
                    value={searchFrom}
                    onChange={(e) => setSearchFrom(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl outline-none text-sm transition-all border ${darkMode ? 'bg-zinc-900 border-zinc-800 focus:border-indigo-500 text-white' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`}
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Nereye?" 
                    value={searchTo}
                    onChange={(e) => setSearchTo(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl outline-none text-sm transition-all border ${darkMode ? 'bg-zinc-900 border-zinc-800 focus:border-indigo-500 text-white' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`}
                  />
                </div>
              </div>
            </div>

            {/* İlan Akışı */}
            <div className="space-y-4">
              {filteredRides.length === 0 ? (
                <div className="text-center py-12 text-gray-500">Aradığınız kriterlere uygun ilan bulunamadı.</div>
              ) : (
                filteredRides.map((ride) => (
                  <div key={ride.id} className={`p-5 rounded-2xl shadow-sm border transition-all hover:shadow-md ${darkMode ? 'bg-[#1e1e1e] border-zinc-800' : 'bg-white border-gray-100'}`}>
                    {/* Sürücü Bilgisi */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <img src={ride.driver.avatar} alt={ride.driver.name} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <h4 className="font-semibold text-sm">{ride.driver.name}</h4>
                          <span className="text-xs text-amber-500">★ {ride.driver.rating} Derecelendirme</span>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-indigo-500">{ride.price} TL</span>
                    </div>

                    {/* Güzergah Bilgisi */}
                    <div className="flex items-center gap-4 my-3 text-sm font-medium">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-500" />
                        <span>{ride.from}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-indigo-500" />
                        <span>{ride.to}</span>
                      </div>
                    </div>

                    {/* Tarih / Koltuk */}
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400 my-2">
                      <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {ride.date}</div>
                      <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {ride.time}</div>
                      <div className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {ride.seats} Boş Koltuk</div>
                    </div>

                    <p className={`text-sm my-3 border-l-2 pl-3 italic ${darkMode ? 'text-zinc-400 border-zinc-700' : 'text-gray-600 border-gray-200'}`}>
                      "{ride.description}"
                    </p>

                    {/* Alt Etkileşim Butonları */}
                    <div className={`flex items-center justify-between pt-3 border-t mt-4 ${darkMode ? 'border-zinc-800' : 'border-gray-100'}`}>
                      <div className="flex items-center gap-4">
                        <button onClick={() => handleLike(ride.id)} className="flex items-center gap-1 text-xs text-rose-500 font-medium hover:scale-105 transition-transform">
                          <Heart className="w-4 h-4 fill-current" /> {ride.likes}
                        </button>
                        <button onClick={() => { setSelectedChat(ride.id); setActiveTab('mesajlar'); }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-indigo-500 font-medium">
                          <MessageSquare className="w-4 h-4" /> {ride.comments} Soru Sor
                        </button>
                      </div>
                      <button 
                        onClick={() => { setSelectedChat(ride.id); setActiveTab('mesajlar'); }}
                        className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium transition-colors"
                      >
                        Rezervasyon Talebi
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* AKTİF SEKME: İLAN VER */}
        {activeTab === 'ilan-ver' && (
          <div className={`p-6 rounded-2xl shadow-sm border max-w-lg mx-auto transition-colors ${darkMode ? 'bg-[#1e1e1e] border-zinc-800' : 'bg-white border-gray-100'}`}>
            <h3 className="text-xl font-bold mb-4 bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">Yeni Yolculuk Paylaş</h3>
            <form onSubmit={handleCreateRide} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 font-medium block mb-1">Nereden</label>
                  <input type="text" required value={newFrom} onChange={(e) => setNewFrom(e.target.value)} placeholder="Örn: İstanbul" className={`w-full p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-medium block mb-1">Nereye</label>
                  <input type="text" required value={newTo} onChange={(e) => setNewTo(e.target.value)} placeholder="Örn: Ankara" className={`w-full p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 font-medium block mb-1">Tarih</label>
                  <input type="text" value={newDate} onChange={(e) => setNewDate(e.target.value)} placeholder="Örn: 20 Haziran" className={`w-full p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-medium block mb-1">Kalkış Saati</label>
                  <input type="text" value={newTime} onChange={(e) => setNewTime(e.target.value)} placeholder="Örn: 09:00" className={`w-full p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 font-medium block mb-1">Koltuk Başı Ücret (TL)</label>
                  <input type="number" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Örn: 300" className={`w-full p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-medium block mb-1">Boş Koltuk Sayısı</label>
                  <input type="number" value={newSeats} onChange={(e) => setNewSeats(e.target.value)} placeholder="Örn: 3" className={`w-full p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`} />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">Yolculuk Notu / Açıklama</label>
                <textarea rows={3} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Yolculuk kuralları, bagaj durumu vb." className={`w-full p-3 rounded-xl outline-none text-sm border resize-none ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`}></textarea>
              </div>

              <button type="submit" className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-500/20">
                İlanı Yayınla
              </button>
            </form>
          </div>
        )}

        {/* AKTİF SEKME: MESAJLAR */}
        {activeTab === 'mesajlar' && (
          <div className={`grid grid-cols-1 md:grid-cols-3 rounded-2xl shadow-sm border overflow-hidden transition-colors h-[500px] ${darkMode ? 'bg-[#1e1e1e] border-zinc-800' : 'bg-white border-gray-100'}`}>
            {/* Sol Sohbet Listesi */}
            <div className={`border-r p-3 space-y-2 ${darkMode ? 'border-zinc-800 bg-zinc-900/40' : 'border-gray-100 bg-gray-50/50'}`}>
              <span className="text-xs font-bold text-gray-400 block px-2 uppercase tracking-wider">Sohbetler</span>
              <div onClick={() => setSelectedChat(1)} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${selectedChat === 1 ? (darkMode ? 'bg-zinc-800' : 'bg-indigo-50') : ''}`}>
                <img src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&h=100&q=80" alt="Mehmet" className="w-10 h-10 rounded-full" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold truncate">Mehmet Yılmaz</h4>
                  <p className="text-xs text-gray-400 truncate">Bavul durumu nedir?</p>
                </div>
              </div>
            </div>

            {/* Sağ Mesajlaşma Ekranı */}
            <div className="col-span-2 flex flex-col justify-between h-full bg-transparent">
              {/* Mesaj Penceresi Başlığı */}
              <div className={`p-4 border-b flex items-center gap-3 ${darkMode ? 'border-zinc-800' : 'border-gray-100'}`}>
                <h3 className="font-semibold text-sm">Mehmet Yılmaz ile Sohbet</h3>
              </div>

              {/* Mesaj Geçmişi */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'Siz' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${msg.sender === 'Siz' ? 'bg-indigo-500 text-white rounded-tr-none' : (darkMode ? 'bg-zinc-800 text-zinc-100 rounded-tl-none' : 'bg-gray-100 text-gray-800 rounded-tl-none')}`}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.time}</span>
                  </div>
                ))}
              </div>

              {/* Mesaj Gönderme Formu */}
              <form onSubmit={handleSendMessage} className={`p-3 border-t flex gap-2 items-center ${darkMode ? 'border-zinc-800' : 'border-gray-100'}`}>
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Mesajınızı yazın..." 
                  className={`flex-1 p-3 rounded-xl outline-none text-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-gray-50 border-gray-200 focus:border-indigo-500'}`}
                />
                <button type="submit" className="p-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl transition-colors shadow-md shadow-indigo-500/10">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

      </main>

      {/* MOBİL VE ALT NAVİGASYON BAR (BOTTOM NAV) */}
      <nav className={`fixed bottom-0 left-0 right-0 border-t backdrop-blur-md z-50 transition-colors ${darkMode ? 'bg-[#1e1e1e]/90 border-zinc-800' : 'bg-white/90 border-gray-200'}`}>
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
          <button 
            onClick={() => setActiveTab('kesfet')} 
            className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors ${activeTab === 'kesfet' ? 'text-indigo-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Compass className="w-5 h-5" />
            <span>Keşfet</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('ilan-ver')} 
            className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors ${activeTab === 'ilan-ver' ? 'text-indigo-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <div className="p-2 bg-indigo-500 rounded-full text-white -mt-5 shadow-lg shadow-indigo-500/30 hover:scale-105 transition-transform">
              <Plus className="w-5 h-5" />
            </div>
            <span>İlan Ver</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('mesajlar')} 
            className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors ${activeTab === 'mesajlar' ? 'text-indigo-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>Mesajlar</span>
          </button>
        </div>
      </nav>

    </div>
  );
}