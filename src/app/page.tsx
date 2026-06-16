'use client';

import { useState } from 'react';
import { BskyAgent } from '@atproto/api';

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
  const [travelType, setTravelType] = useState('Araba');
  const [sharing, setSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const [feed, setFeed] = useState<any[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);

  const fetchMyFeed = async (activeAgent: BskyAgent, userHandle: string) => {
    setFeedLoading(true);
    try {
      const response = await activeAgent.app.bsky.feed.getAuthorFeed({
        actor: userHandle,
        limit: 50,
      });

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
      const cleanType = tagMapping[travelType] || 'araba';
      const specialTag = `#yolculuk${cleanType}`;
      const fullText = `${postText}\n\n${specialTag}`;

      await agentInstance.post({
        text: fullText,
        createdAt: new Date().toISOString(),
      });

      setPostText('');
      setShareSuccess(true);
      
      setTimeout(() => {
        fetchMyFeed(agentInstance, user.handle);
        setShareSuccess(false);
      }, 1200);
    } catch (err) {
      alert('Paylaşım yapılırken bir hata oluştu.');
    } finally {
      setSharing(false);
    }
  };

  const filteredFeed = feed.filter((post) => {
    const text = post.record.text || '';
    if (travelType === 'Araba') return /#yolculuk(araba)/i.test(text);
    if (travelType === 'Otobüs') return /#yolculuk(otobüs|otobus)/i.test(text);
    if (travelType === 'Uçak') return /#yolculuk(uçak|ucak)/i.test(text);
    return true;
  });

  return (
    <main className="min-h-screen bg-black text-white font-sans flex flex-col items-center">
      
      {/* Üst Bar / Header */}
      <header className="w-full max-w-xl border-b border-zinc-800 p-4 sticky top-0 bg-black/80 backdrop-blur-md z-10 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight uppercase">Yolculuk</h1>
          <p className="text-[11px] text-zinc-500">Sadece yolda olanlar için</p>
        </div>
        {user && (
          <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[11px] font-bold text-zinc-300">Canlı</span>
          </div>
        )}
      </header>

      <div className="w-full max-w-xl flex flex-col">
        
        {/* Giriş Paneli (Twitter tarzı kart yapısı) */}
        {!user ? (
          <div className="p-4 border-b border-zinc-800">
            <form onSubmit={handleLogin} className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/50 space-y-4">
              <h3 className="text-base font-bold tracking-tight text-center">Ağa Bağlan</h3>
              {error && <p className="text-xs text-red-500 font-bold text-center">{error}</p>}
              <div className="space-y-3">
                <input type="text" placeholder="Kullanıcı Adı (ornek.bsky.social)" value={handle} onChange={(e) => setHandle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-zinc-500 transition-all" required />
                <input type="password" placeholder="Uygulama Şifresi (aaaa-bbbb-cccc-dddd)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-zinc-500 transition-all" required />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-white text-black rounded-full text-sm font-bold hover:bg-zinc-200 transition-all">
                {loading ? 'Bağlanılıyor...' : 'Giriş Yap'}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col">
            
            {/* Twitter Tarzı Sekme Menüsü (Tab) */}
            <div className="grid grid-cols-3 border-b border-zinc-800 text-center font-bold text-sm text-zinc-500">
              {['Araba', 'Otobüs', 'Uçak'].map((type) => (
                <button key={type} type="button" onClick={() => setTravelType(type)} className="py-3.5 relative hover:bg-zinc-900/50 transition-all flex items-center justify-center space-x-1.5 text-xs tracking-wide uppercase">
                  <span>{type === 'Araba' ? '🚗' : type === 'Otobüs' ? '🚌' : '✈️'}</span>
                  <span className={travelType === type ? 'text-white' : ''}>{type}</span>
                  {travelType === type && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-white rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Twitter Tarzı Tweet Atma Alanı */}
            <form onSubmit={handlePostSubmit} className="p-4 border-b border-zinc-800 flex space-x-3 bg-black">
              {/* Sol Sol Profil Avatarı */}
              <div className="w-10 h-10 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center font-bold text-xs shrink-0 text-zinc-300">
                {user.displayName?.substring(0, 2).toUpperCase() || 'YO'}
              </div>
              
              {/* Sağ Taraf - Girdi Alanı */}
              <div className="flex-1 flex flex-col space-y-2">
                <textarea rows={3} placeholder={`${travelType} yolculuğu nasıl geçiyor? Neler var, yollar nasıl...`} value={postText} onChange={(e) => setPostText(e.target.value)} className="w-full bg-transparent text-base text-white placeholder-zinc-500 focus:outline-none resize-none pt-1" required />
                
                {shareSuccess && (
                  <p className="text-xs text-green-400 font-medium">✓ Notun {travelType} akışına fırlatıldı.</p>
                )}

                <div className="flex justify-between items-center pt-2 border-t border-zinc-900">
                  <span className="text-[11px] text-zinc-500 bg-zinc-900 px-2.5 py-1 rounded-full font-mono">
                    #yolculuk{tagMapping[travelType]}
                  </span>
                  <button type="submit" disabled={sharing} className="px-5 py-2 bg-white text-black rounded-full text-xs font-bold hover:bg-zinc-200 transition-all shrink-0">
                    {sharing ? 'Gönderiliyor...' : 'Paylaş'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Canlı Twitter Akış Zaman Tüneli (Feed) */}
        {user && (
          <div className="flex flex-col">
            <div className="flex justify-between items-center p-3 px-4 bg-zinc-950/40 border-b border-zinc-900">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Zaman Tüneli</span>
              <button onClick={() => agentInstance && fetchMyFeed(agentInstance, user.handle)} className="text-xs text-zinc-500 hover:text-white transition-all">
                ↻ Yenile
              </button>
            </div>

            {feedLoading && filteredFeed.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500 animate-pulse">Akış süzülüyor...</div>
            ) : filteredFeed.length === 0 ? (
              <div className="p-12 text-center text-sm text-zinc-500">Bu kategoride henüz bir yolculuk notun yok.</div>
            ) : (
              filteredFeed.map((post: any) => (
                <div key={post.cid} className="p-4 border-b border-zinc-800 hover:bg-zinc-950/40 transition-all flex space-x-3">
                  
                  {/* Tweet Sahibi Avatarı */}
                  <div className="w-10 h-10 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center font-bold text-xs shrink-0 text-zinc-300">
                    {post.author.displayName?.substring(0, 2).toUpperCase() || 'YO'}
                  </div>

                  {/* Tweet İçeriği */}
                  <div className="flex-1 flex flex-col space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-sm text-white hover:underline cursor-pointer">
                        {post.author.displayName || post.author.handle.split('.')[0]}
                      </span>
                      <span className="text-xs text-zinc-500">
                        @{post.author.handle.split('.')[0]}
                      </span>
                      <span className="text-xs text-zinc-500">·</span>
                      <span className="text-xs text-zinc-500">
                        {new Date(post.record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-200 leading-normal break-words whitespace-pre-wrap">
                      {post.record.text.replace(/#yolculuk(araba|otobüs|otobus|uçak|ucak)/gi, '').trim()}
                    </p>
                    
                    <div className="pt-2 flex items-center">
                      <span className="text-[10px] text-zinc-500 bg-zinc-900/60 border border-zinc-800 px-2 py-0.5 rounded">
                        {travelType === 'Araba' && '🚗 Araba'}
                        {travelType === 'Otobüs' && '🚌 Otobüs'}
                        {travelType === 'Uçak' && '✈️ Uçak'}
                      </span>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </main>
  );
}