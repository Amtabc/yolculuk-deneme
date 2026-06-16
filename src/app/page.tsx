'use client';

import { useState } from 'react';
import { BskyAgent } from '@atproto/api';

// 1. Türkçe karakterleri temizleyen güvenli harita
const tagMapping: { [key: string]: string } = {
  'Araba': 'araba',
  'Otobüs': 'otobus',
  'Uçak': 'ucak'
};

export default function Home() {
  const [handle, setHandle] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState('');
  const [agentInstance, setAgentInstance] = useState<BskyAgent | null>(null);
  const [postText, setPostText] = useState('');
  const [travelType, setTravelType] = useState('Araba'); // Hem paylaşım hem filtreleme anahtarı
  const [sharing, setSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  // Akış Hafıza Alanı
  const [feed, setFeed] = useState<any[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);

  // Tüm seyahat gönderilerini çeken ana fonksiyon
  const fetchMyFeed = async (activeAgent: BskyAgent, userHandle: string) => {
    setFeedLoading(true);
    try {
      const response = await activeAgent.app.bsky.feed.getAuthorFeed({
        actor: userHandle,
        limit: 50,
      });

      // Profildeki TÜM seyahat gönderilerini toplu halde filtreleyip hafızaya alıyoruz
      const travelPosts = (response.data.feed || []).filter((item: any) => {
        const text = item.post.record.text || '';
        return /#yolculuk(araba|otobüs|otobus|uçak|ucak)/i.test(text);
      });

      setFeed(travelPosts.map(item => item.post));
    } catch (err) {
      console.error('Profil akışı çekilemedi:', err);
    } finally {
      setFeedLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const agent = new BskyAgent({ service: 'https://bsky.social' });
      const response = await agent.login({ identifier: handle, password: password });
      
      setUser(response.data);
      setAgentInstance(agent);
      fetchMyFeed(agent, response.data.handle);
    } catch (err: any) {
      setError('Giriş başarısız. Bilgileri kontrol et.');
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentInstance || !postText || !user) return;
    setSharing(true);
    setShareSuccess(false);

    try {
      // Haritadan temiz İngilizce karakterli etiketi alıyoruz
      const cleanType = tagMapping[travelType] || 'araba';
      const specialTag = `#yolculuk${cleanType}`;
      const fullText = `${postText}\n\n${specialTag}`;

      await agentInstance.post({
        text: fullText,
        createdAt: new Date().toISOString(),
      });

      setPostText('');
      setShareSuccess(true);
      
      setTimeout(() => fetchMyFeed(agentInstance, user.handle), 1200);
    } catch (err) {
      alert('Paylaşım yapılırken bir hata oluştu.');
    } finally {
      setSharing(false);
    }
  };

  // Ekranda listelenecek gönderileri seçilen sekmeye göre filtreleyen süzgeç
  const filteredFeed = feed.filter((post) => {
    const text = post.record.text || '';
    if (travelType === 'Araba') return /#yolculuk(araba)/i.test(text);
    if (travelType === 'Otobüs') return /#yolculuk(otobüs|otobus)/i.test(text);
    if (travelType === 'Uçak') return /#yolculuk(uçak|ucak)/i.test(text);
    return true;
  });

  return (
    <main className="min-h-screen bg-black text-white p-8 font-mono flex flex-col items-center">
      
      <header className="w-full max-w-xl border-b border-white pb-6 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tighter uppercase">YOLCULUK</h1>
          <p className="text-xs text-zinc-400 tracking-widest mt-1">SADECE YOLDA OLANLAR İÇİN</p>
        </div>
        {user && (
          <span className="text-xs border border-white px-2 py-1 bg-white text-black font-bold uppercase">
            ÇEVRİMİÇİ
          </span>
        )}
      </header>

      <div className="w-full max-w-xl space-y-8">
        
        {!user ? (
          <form onSubmit={handleLogin} className="border border-white p-6 bg-zinc-950 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider border-b border-zinc-800 pb-2">GİRİŞ PANELİ</h3>
            {error && <p className="text-xs text-red-500 font-bold">{error}</p>}
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase tracking-widest mb-1">Kullanıcı Adı</label>
              <input type="text" placeholder="ornek.bsky.social" value={handle} onChange={(e) => setHandle(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white focus:outline-none focus:border-white rounded-none" required />
            </div>
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase tracking-widest mb-1">Uygulama Şifresi</label>
              <input type="password" placeholder="aaaa-bbbb-cccc-dddd" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white focus:outline-none focus:border-white rounded-none" required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-2 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white border hover:border-white transition-all rounded-none">
              {loading ? 'BAĞLANILIYOR...' : 'AĞA BAĞLAN'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="border border-white p-4 bg-zinc-950 flex items-center space-x-4">
              <div className="w-10 h-10 border border-white flex items-center justify-center font-bold bg-zinc-900">
                {user.displayName?.substring(0, 2).toUpperCase() || 'YO'}
              </div>
              <div>
                <h2 className="text-sm font-bold tracking-tight">@{user.handle.split('.')[0]}</h2>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Yolcu Profili</p>
              </div>
            </div>

            {/* VASITA SEÇİMİ (Hem filtre hem paylaşım türünü belirliyor) */}
            <div className="space-y-2">
              <label className="block text-[10px] text-zinc-400 uppercase tracking-widest">Aktif Seyahat Modu / Filtre</label>
              <div className="grid grid-cols-3 gap-2">
                {['Araba', 'Otobüs', 'Uçak'].map((type) => (
                  <button key={type} type="button" onClick={() => setTravelType(type)} className={`py-2 text-xs font-bold uppercase border transition-all ${travelType === type ? 'bg-white text-black border-white' : 'bg-black text-white border-zinc-700 hover:border-white'}`}>
                    {type === 'Araba' ? '🚗 ' : type === 'Otobüs' ? '🚌 ' : '✈️ '}{type}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handlePostSubmit} className="border border-white p-6 bg-zinc-950 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 border-b border-zinc-900 pb-2">// {travelType.toUpperCase()} İLE YENİ NOT DÜŞ</h3>
              {shareSuccess && <p className="text-xs text-green-400 font-bold uppercase">✓ Notun {travelType} etiketiyle fırlatıldı!</p>}
              <div>
                <textarea rows={3} placeholder={`${travelType} yolculuğu nasıl geçiyor? Hava, yollar, tesisler...`} value={postText} onChange={(e) => setPostText(e.target.value)} className="w-full bg-black border border-zinc-700 p-3 text-sm text-white focus:outline-none focus:border-white rounded-none resize-none" required />
              </div>
              <button type="submit" disabled={sharing} className="w-full py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white border hover:border-white transition-all rounded-none">
                {sharing ? 'YOLA ÇIKARILIYOR...' : 'YOLCULUK NOTUNU PAYLAŞ'}
              </button>
            </form>
          </div>
        )}

        {user && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">// CANLI {travelType.toUpperCase()} GEÇMİŞİNİZ</h3>
              <button onClick={() => agentInstance && fetchMyFeed(agentInstance, user.handle)} className="text-[10px] text-zinc-500 hover:text-white uppercase tracking-widest">
                [ Yenile ]
              </button>
            </div>

            {feedLoading && filteredFeed.length === 0 ? (
              <p className="text-xs text-zinc-500 animate-pulse tracking-widest uppercase">Kayıtlar süzülüyor...</p>
            ) : filteredFeed.length === 0 ? (
              <p className="text-xs text-zinc-500 uppercase">Bu sekmede henüz bir seyahat kaydınız yok.</p>
            ) : (
              filteredFeed.map((post: any) => (
                <div key={post.cid} className="border border-white p-6 rounded-none bg-zinc-950 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 border border-white flex items-center justify-center font-bold text-xs bg-zinc-900">
                        {post.author.displayName?.substring(0, 2).toUpperCase() || 'YO'}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">@{post.author.handle.split('.')[0]}</h4>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-wider">
                          {travelType === 'Araba' && '🚗 Araba Seyahati'}
                          {travelType === 'Otobüs' && '🚌 Otobüs Seyahati'}
                          {travelType === 'Uçak' && '✈️ Uçak Seyahati'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(post.record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="text-sm leading-relaxed text-zinc-200">
                    {post.record.text.replace(/#yolculuk(araba|otobüs|otobus|uçak|ucak)/gi, '').trim()}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </main>
  );
}