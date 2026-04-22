import { NextResponse } from 'next/server';

// Database Pengetahuan Lokal (Jika API Google mati)
const LOCAL_BRAIN: Record<string, string> = {
  ritual: "Ritual is a Sovereign AI network that brings AI computation on-chain. It's the infrastructure for decentralized AI sovereignty.",
  infernet: "Infernet is Ritual's first product—an SDK that allows any smart contract to request and verify AI model outputs.",
  mission: "Our mission is to ensure AI remains open and community-owned through decentralization.",
  wallpaper: "This showcase displays high-quality visual assets deployed on the Ritual network.",
  hello: "Greetings, Commander. My neural links are currently in low-power mode, but I can still answer questions about Ritual.",
};

export async function POST(request: Request) {
  try {
    const { message, galleryContext } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    const msgLower = message.toLowerCase();

    // TAHAP 1: Coba panggil Gemini
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `You are the Ritual AI Overseer. Context: ${galleryContext}. User: ${message}` }] }],
          generationConfig: { maxOutputTokens: 150, temperature: 0.7 }
        })
      });

      const data = await response.json();
      
      // Jika Sukses (Tidak ada error quota/404)
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return NextResponse.json({ reply: data.candidates[0].content.parts[0].text });
      }
    } catch (e) {
      console.log("Gemini failed, using Local Brain.");
    }

    // TAHAP 2: Fallback ke Otak Lokal (Cerdas Sederhana)
    let reply = "I am currently processing high-level computations. I can tell you about Ritual's mission, Infernet, or our Sovereign AI goals. What would you like to know?";
    
    if (msgLower.includes('ritual')) reply = LOCAL_BRAIN.ritual;
    else if (msgLower.includes('infernet')) reply = LOCAL_BRAIN.infernet;
    else if (msgLower.includes('mission') || msgLower.includes('goal')) reply = LOCAL_BRAIN.mission;
    else if (msgLower.includes('wallpaper') || msgLower.includes('gallery')) reply = LOCAL_BRAIN.wallpaper;
    else if (msgLower.includes('hello') || msgLower.includes('hi')) reply = LOCAL_BRAIN.hello;

    return NextResponse.json({ 
      reply: `[BACKUP_MODE] ${reply}` 
    });

  } catch (error: any) {
    return NextResponse.json({ reply: "NEURAL LINK CRITICAL ERROR." }, { status: 500 });
  }
}
