import { NextResponse } from 'next/server';
import { BskyAgent } from '@atproto/api';

export async function POST(request: Request) {
  try {
    const { email, handle, password } = await request.json();

    const agent = new BskyAgent({ service: 'https://bsky.social' });

    let fullHandle = handle.trim();
    if (!fullHandle.includes('.')) {
      fullHandle = `${fullHandle}.bsky.social`;
    }

    const response = await agent.api.com.atproto.server.createAccount({
      email: email.trim(),
      handle: fullHandle,
      password: password,
    });

    return NextResponse.json({ success: true, data: response.data });
  } catch (error: any) {
    console.error('Kayıt esnasında sunucu hatası:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Kayıt işlemi gerçekleştirilemedi.' },
      { status: 400 }
    );
  }
}