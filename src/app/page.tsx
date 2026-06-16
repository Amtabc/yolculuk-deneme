'use client';

import { useState, useEffect } from 'react';
import { generatePrivateKey, getPublicKey, finalizeEvent, nip19 } from 'nostr-tools/pure';
import { Relay } from 'nostr-tools/relay';

// Nostr ağına mesajları göndereceğimiz bağımsız sunucular (Relay'ler)
const RELAY_URL = 'wss://relay.damus.io'; 

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null); // { privkey: string, pubkey: string }
  const [postText, setPostText] = useState('');
  const [feed, setFeed] = useState<any[]>([]);

  // 1. Kayıt / Anahtar Oluşturma
  const handleRegister = () => {
    setLoading(true);
    const privkey = generatePrivateKey();
    const pubkey = getPublicKey(privkey);
    
    const userData = { privkey, pubkey };
    localStorage.setItem('nostr_user', JSON.stringify(userData));
    setUser(userData);
    setLoading(false);
  };

  // 2. Paylaşım Yapma (Kendi anahtarıyla imzalıyor)
  const handlePost = async () => {
    if (!postText || !user) return;
    setLoading(true);

    const relay = await Relay.connect(RELAY_URL);
    
    let event = {
      kind: 1,
      pubkey: user.pubkey,
      created_at: Math.floor(Date.now() / 1000),
      tags: [],
      content: postText,
    };

    // İmzala
    const signedEvent = finalizeEvent(event, user.privkey);
    await relay.publish(signedEvent);
    
    setPostText('');
    setLoading(false);
    alert('Nostr ağında paylaşıldı!');
    relay.close();
  };

  // 3. Basit bir "Giriş" kontrolü
  useEffect(() => {
    const saved = localStorage.getItem('nostr_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  return (
    <main className="min-h-screen bg-black text-white p-4 flex flex-col items-center">
      <div className="w-full max-w-xl space-y-6">
        <header className="border-b border-zinc-800 pb-4">
          <h1 className="text-2xl font-bold">YOLCULUK (Nostr)</h1>
          <p className="text-xs text-zinc-500">Tamamen Bağımsız ve Sansürsüz</p>
        </header>

        {!user ? (
          <div className="p-6 border border-zinc-800 rounded-2xl bg-zinc-900 text-center space-y-4">
            <h2 className="font-bold">Hesabın Yok mu?</h2>
            <button onClick={handleRegister} className="w-full bg-white text-black py-3 rounded-full font-bold">
              {loading ? 'Oluşturuluyor...' : 'Hemen Anahtarını Üret'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900 rounded-xl">
              <p className="text-xs text-zinc-400">Public Key'in (Kimliğin):</p>
              <p className="text-[10px] font-mono text-zinc-600 truncate">{user.pubkey}</p>
            </div>
            
            <textarea 
              value={postText} 
              onChange={(e) => setPostText(e.target.value)}
              className="w-full bg-zinc-950 p-4 border border-zinc-800 rounded-xl"
              placeholder="Yolculuğun nasıl geçiyor?"
            />
            <button onClick={handlePost} className="w-full bg-white text-black py-3 rounded-full font-bold">
              {loading ? 'Paylaşılıyor...' : 'Ağa Gönder'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}