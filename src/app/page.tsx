'use client';

import { useState, useEffect } from 'react';
import { generateSecretKey, getPublicKey, finalizeEvent } from 'nostr-tools/pure';
import { Relay } from 'nostr-tools/relay';

// Nostr ağına mesajları göndereceğimiz relay
const RELAY_URL = 'wss://relay.damus.io'; 

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null); 
  const [postText, setPostText] = useState('');

  // 1. Kayıt / Anahtar Oluşturma
  const handleRegister = () => {
    setLoading(true);
    // Kütüphane güncellemesine uygun olarak generateSecretKey kullanıyoruz
    const secretKey = generateSecretKey();
    const pubkey = getPublicKey(secretKey);
    
    // Uint8Array formatındaki key'i hex string'e çevirerek saklıyoruz
    const privkeyHex = Buffer.from(secretKey).toString('hex');
    
    const userData = { privkey: privkeyHex, pubkey };
    localStorage.setItem('nostr_user', JSON.stringify(userData));
    setUser(userData);
    setLoading(false);
  };

  // 2. Paylaşım Yapma
  const handlePost = async () => {
    if (!postText || !user) return;
    setLoading(true);

    try {
      const relay = await Relay.connect(RELAY_URL);
      
      // Hex string'i tekrar Uint8Array'e çeviriyoruz
      const privkeyBytes = Uint8Array.from(Buffer.from(user.privkey, 'hex'));
      
      let event = {
        kind: 1,
        pubkey: user.pubkey,
        created_at: Math.floor(Date.now() / 1000),
        tags: [],
        content: postText,
      };

      const signedEvent = finalizeEvent(event, privkeyBytes);
      await relay.publish(signedEvent);
      
      setPostText('');
      alert('Nostr ağında paylaşıldı!');
      relay.close();
    } catch (err) {
      console.error(err);
      alert('Paylaşım sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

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
            <button onClick={handleRegister} className="w-full bg-white text-black py-3 rounded-full font-bold hover:bg-zinc-200 transition-all">
              {loading ? 'Oluşturuluyor...' : 'Hemen Anahtarını Üret'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900 rounded-xl">
              <p className="text-xs text-zinc-400">Kimliğin (Public Key):</p>
              <p className="text-[10px] font-mono text-zinc-600 truncate">{user.pubkey}</p>
            </div>
            
            <textarea 
              value={postText} 
              onChange={(e) => setPostText(e.target.value)}
              className="w-full bg-zinc-950 p-4 border border-zinc-800 rounded-xl text-sm"
              placeholder="Yolculuğun nasıl geçiyor?"
              rows={4}
            />
            <button onClick={handlePost} className="w-full bg-white text-black py-3 rounded-full font-bold hover:bg-zinc-200 transition-all">
              {loading ? 'Paylaşılıyor...' : 'Ağa Gönder'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}