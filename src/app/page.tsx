'use client';

import { useState } from 'react';
import { BskyAgent } from '@atproto/api';

const tagMapping: { [key: string]: string } = {
  'Araba': 'araba',
  'Otobüs': 'otobus',
  'Uçak': 'ucak'
};

export default function Home() {
  // Giriş ve Agent State'leri
  const [handle, setHandle] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState('');
  const [agentInstance, setAgentInstance] = useState<BskyAgent | null>(null);

  // Paylaşım State'leri
  const [postText, setPostText] = useState('');
  const [travelType, setTravelType] = useState('Araba');
  const [sharing, setSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  // Akış State'leri
  const [feed, setFeed] = useState<any[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);

  // Kendi Profilini Düzenleme State'leri
  const [activeTab, setActiveTab] = useState<'feed' | 'edit-profile'>('feed');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [profileUpdating, setProfileUpdating] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Başkasının Profiline Bakma (Modal) State'leri
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [selectedProfileFeed, setSelectedProfileFeed] = useState<any[]>([]);
  const [selectedProfileLoading, setSelectedProfileLoading] = useState(false);

  // Tüm seyahat gönderilerini çeken fonksiyon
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
      setNewDisplayName(response.data.displayName || '');
      setNewDescription(response.data.description || '');
      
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

  // Kendi Profil Bilgilerini AT Protocol Üzerinde Güncelleme
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentInstance || !user) return;
    setProfileUpdating(true);
    setProfileSuccess(false);

    try {
      // Önce mevcut profil kaydını (repo) çekiyoruz ki var olan avatar vb. kaybolmasın
      const currentProfile = await agentInstance.app.bsky.actor.getProfile({ actor: user.handle });
      
      // com.atproto.repo.putRecord ile profili güncelliyoruz
      await agentInstance.api.com.atproto.repo.putRecord({
        repo: user.did,
        collection: 'app.bsky.actor.profile',
        rkey: 'self',
        record: {
          displayName: newDisplayName,
          description: newDescription,
          avatar: currentProfile.data.avatar, // Mevcut avatarı koru
        }
      });

      // Yerel user durumunu güncelle
      setUser({
        ...user,
        displayName: newDisplayName,
        description: newDescription
      });

      setProfileSuccess(true);
      setActiveTab('feed');
    } catch (err) {
      console.error(err);
      alert('Profil güncellenirken bir hata oluştu.');
    } finally {
      setProfileUpdating(false);
    }
  };

  // Başka Bir Kullanıcının Profil Detaylarını Çekme (Modal İçin)
  const openUserProfile = async (targetHandle: string) => {
    if (!agentInstance) return;
    setSelectedProfileLoading(true);
    setSelectedProfile(null);
    setSelectedProfileFeed([]);

    try {
      // 1. Profil Kartı Bilgileri
      const profileRes = await agentInstance.app.bsky.actor.getProfile({ actor: targetHandle });
      setSelectedProfile(profileRes.data);

      // 2. O Kullanıcının Yolculuk Tweetleri
      const feedRes = await agentInstance.app.bsky.feed.getAuthorFeed({ actor: targetHandle, limit: 30 });
      const userTravelPosts = (feedRes.data.feed || []).filter((item: any) => {
        const text = item.post.record.text || '';
        return /#yolculuk(araba|otobüs|otobus|uçak|ucak)/i.test(text);
      });
      setSelectedProfileFeed(userTravelPosts.map(item => item.post));

    } catch (err) {
      alert('Kullanıcı profili yüklenemedi.');
    } finally {
      setSelectedProfileLoading(false);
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
    <main className="min-h-screen bg-black text-white font-sans flex flex-col items-center relative">
      
      {/* Üst Bar / Header */}
      <header className="w-full max-w-xl border-b border-zinc-800 p-4 sticky top-0 bg-black/80 backdrop-blur-md z-10 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight uppercase cursor-pointer" onClick={() => setActiveTab('feed')}>Yolculuk</h1>
          <p className="text-[11px] text-zinc-500">Sadece yolda olanlar için</p>
        </div>
        {user && (
          <div className="flex items-center space-x-3">
            <button onClick={() => setActiveTab(activeTab === 'feed' ? 'edit-profile' : 'feed')} className="text-xs font-bold border border-zinc-700 px-3 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-all">
              {activeTab === 'feed' ? '⚙️ Profili Düzenle' : '🏠 Akışa Dön'}
            </button>
          </div>
        )}
      </header>

      <div className="w-full max-w-xl flex flex-col pb-20">
        
        {/* Giriş Paneli */}
        {!user ? (
          <div className="p-4 border-b border-zinc-800">
            <form onSubmit={handleLogin} className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/50 space-y-4">
              <h3 className="text-base font-bold tracking-tight text-center">Ağa Bağlan</h3>
              {error && <p className="text-xs text-red-500 font-bold text-center">{error}</p>}
              <div className="space-y-3">
                <input type="text" placeholder="Kullanıcı Adı (ornek.bsky.social)" value={handle} onChange={(e) => setHandle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-zinc-500 transition-all" required />
                <input type="password" placeholder="Uygulama Şifresi" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-zinc-500 transition-all" required />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-white text-black rounded-full text-sm font-bold hover:bg-zinc-200 transition-all">
                {loading ? 'Bağlanılıyor...' : 'Giriş Yap'}
              </button>
            </form>
          </div>
        ) : activeTab === 'edit-profile' ? (
          
          /* PROFİL DÜZENLEME PANELİ SEYFASI */
          <div className="p-4 space-y-6">
            <div className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950/50 space-y-4">
              <h3 className="text-base font-bold tracking-tight border-b border-zinc-800 pb-2">Profil Ayarları (AT Protocol)</h3>
              
              <div className="flex items-center space-x-3 p-3 bg-zinc-900/50 border border-zinc-800 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-mono text-xs text-zinc-400">IMG</div>
                <p className="text-[11px] text-zinc-400 leading-tight">Profil resminiz doğrudan ana Bluesky ağından çekilir. Değiştirmek için resmi bsky.app profilinizden güncelleyebilirsiniz.</p>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1">Görünen İsim</label>
                  <input type="text" value={newDisplayName} onChange={(e) => setNewDisplayName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500" placeholder="İsminiz" />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1">Biyografi / Hakkımda</label>
                  <textarea rows={3} value={newDescription} onChange={(e) => setNewDescription(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-zinc-500 resize-none" placeholder="Kendinizden bahsedin..." />
                </div>
                <button type="submit" disabled={profileUpdating} className="w-full py-2.5 bg-white text-black font-bold text-xs rounded-full hover:bg-zinc-200 transition-all uppercase tracking-wider">
                  {profileUpdating ? 'Değişiklikler Ağda Güncelleniyor...' : 'Profili Kaydet'}
                </button>
              </form>
            </div>
          </div>

        ) : (
          
          /* TWITTER AKIŞ ANA SAYFASI */
          <div className="flex flex-col">
            
            {/* Sekme Menüsü */}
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

            {/* Tweet Atma Kutusu */}
            <form onSubmit={handlePostSubmit} className="p-4 border-b border-zinc-800 flex space-x-3 bg-black">
              <div onClick={() => openUserProfile(user.handle)} className="w-10 h-10 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center font-bold text-xs shrink-0 text-zinc-300 cursor-pointer hover:opacity-80 transition-all">
                {user.displayName?.substring(0, 2).toUpperCase() || 'YO'}
              </div>
              <div className="flex-1 flex flex-col space-y-2">
                <textarea rows={3} placeholder={`${travelType} yolculuğu nasıl geçiyor? Neler var, yollar nasıl...`} value={postText} onChange={(e) => setPostText(e.target.value)} className="w-full bg-transparent text-base text-white placeholder-zinc-500 focus:outline-none resize-none pt-1" required />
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

            {/* Zaman Tüneli Listesi */}
            <div className="flex flex-col">
              <div className="flex justify-between items-center p-3 px-4 bg-zinc-950/40 border-b border-zinc-900">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Zaman Tüneli</span>
                <button onClick={() => agentInstance && fetchMyFeed(agentInstance, user.handle)} className="text-xs text-zinc-500 hover:text-white transition-all">↻ Yenile</button>
              </div>

              {feedLoading && filteredFeed.length === 0 ? (
                <div className="p-8 text-center text-sm text-zinc-500 animate-pulse">Akış süzülüyor...</div>
              ) : filteredFeed.length === 0 ? (
                <div className="p-12 text-center text-sm text-zinc-500">Bu kategoride henüz bir yolculuk notun yok.</div>
              ) : (
                filteredFeed.map((post: any) => (
                  <div key={post.cid} className="p-4 border-b border-zinc-800 hover:bg-zinc-950/20 transition-all flex space-x-3">
                    
                    {/* Profil Açma Tetikleyici Avatar */}
                    <div onClick={() => openUserProfile(post.author.handle)} className="w-10 h-10 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center font-bold text-xs shrink-0 text-zinc-300 cursor-pointer hover:scale-105 transition-all">
                      {post.author.displayName?.substring(0, 2).toUpperCase() || 'YO'}
                    </div>

                    <div className="flex-1 flex flex-col space-y-1">
                      <div className="flex items-center space-x-1.5">
                        <span onClick={() => openUserProfile(post.author.handle)} className="font-bold text-sm text-white hover:underline cursor-pointer">
                          {post.author.displayName || post.author.handle.split('.')[0]}
                        </span>
                        <span className="text-xs text-zinc-500">@{post.author.handle}</span>
                        <span className="text-xs text-zinc-500">·</span>
                        <span className="text-xs text-zinc-500">
                          {new Date(post.record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-200 leading-normal break-words whitespace-pre-wrap">
                        {post.record.text.replace(/#yolculuk(araba|otobüs|otobus|uçak|ucak)/gi, '').trim()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================== */}
      {/* 👤 SOSYAL PROFIL DETAY MODALI (Tıklanan Kişinin Dünyası) */}
      {/* ========================================================== */}
      {(selectedProfileLoading || selectedProfile) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden max-h-[85vh] flex flex-col shadow-2xl">
            
            {/* Modal Kapatma Butonu */}
            <div className="p-3 border-b border-zinc-900 flex justify-between items-center bg-zinc-950">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Yolcu Kartı</span>
              <button onClick={() => { setSelectedProfile(null); setSelectedProfileFeed([]); }} className="text-zinc-500 hover:text-white text-sm font-mono px-2 py-1">[ Kapat ]</button>
            </div>

            {selectedProfileLoading ? (
              <div className="p-12 text-center text-sm text-zinc-500 animate-pulse">Profil verileri ağdan çekiliyor...</div>
            ) : (
              <div className="overflow-y-auto flex-1">
                {/* Profil Banner Alanı */}
                <div className="h-24 bg-zinc-900 border-b border-zinc-800 relative">
                  <div className="absolute -bottom-8 left-4 w-16 h-16 rounded-full bg-zinc-950 border-2 border-zinc-800 flex items-center justify-center font-bold text-base text-white shadow-md">
                    {selectedProfile?.displayName?.substring(0, 2).toUpperCase() || 'YO'}
                  </div>
                </div>

                {/* Profil Detayları */}
                <div className="p-4 pt-10 space-y-2 border-b border-zinc-900">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-white">{selectedProfile?.displayName || selectedProfile?.handle}</h2>
                    <p className="text-xs text-zinc-500">@{selectedProfile?.handle}</p>
                  </div>
                  
                  {selectedProfile?.description && (
                    <p className="text-sm text-zinc-300 leading-normal whitespace-pre-wrap pt-1">{selectedProfile.description}</p>
                  )}

                  {/* Takipçi Sayaçları */}
                  <div className="flex space-x-4 pt-2 text-xs text-zinc-500 font-mono">
                    <div><strong className="text-zinc-300">{selectedProfile?.followersCount || 0}</strong> takipçi</div>
                    <div><strong className="text-zinc-300">{selectedProfile?.followsCount || 0}</strong> takip</div>
                  </div>
                </div>

                {/* Kullanıcının Yolculuk Notları */}
                <div className="flex flex-col">
                  <div className="p-3 bg-zinc-900/30 border-b border-zinc-900 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                    Kullanıcının Yolculuk Defteri ({selectedProfileFeed.length})
                  </div>
                  
                  {selectedProfileFeed.length === 0 ? (
                    <div className="p-8 text-center text-xs text-zinc-600">Bu yolcunun henüz paylaştığı bir kayıt yok.</div>
                  ) : (
                    selectedProfileFeed.map((post: any) => (
                      <div key={post.cid} className="p-4 border-b border-zinc-900 hover:bg-zinc-900/10 transition-all space-y-1">
                        <div className="text-[10px] text-zinc-500">
                          {new Date(post.record.createdAt).toLocaleDateString()} · {new Date(post.record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <p className="text-sm text-zinc-300 leading-normal break-words whitespace-pre-wrap">
                          {post.record.text.replace(/#yolculuk(araba|otobüs|otobus|uçak|ucak)/gi, '').trim()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </main>
  );
}