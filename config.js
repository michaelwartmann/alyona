// Settings for your copy of Alyona. Change these freely.
window.CONFIG={
 // Used only with your own OpenRouter key (typed into the app under ⚙, never written into this file):
 chatModel:'anthropic/claude-haiku-5.5',
 earModel:'mistralai/voxtral-small-transcribe-3-0',
 voiceModel:'microsoft/mai-voice-2.1-flash',
 voice:'ru-RU-Masha:MAI-Voice-2.1-Flash',

 // Michael's own server. It answers only on his pages, so in your copy this part does nothing. You can delete it.
 host:{
  pages:['xn--iqru82bwkw.xn--rhqv96g','michaelwartmann.github.io'],
  api:'https://bbscvofuqucsxvamkwnx.supabase.co/functions/v1/alyona-learn',
  voice:'https://keledi-proxy-mikeio.vercel.app/api/el?v=y5RzlVUoWWdmXCno0fvj'
 }
};
