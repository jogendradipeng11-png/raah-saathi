# राह-साथी v4: keys एक बार, हर फोन पर अपने आप
**keys को सीधे ऐप या GitHub में कभी न डालें** (Public repo से चोरी होती हैं और Google/xAI उन्हें बंद कर देते हैं)।
इसकी जगह keys एक छोटे मुफ़्त Cloudflare Worker में छिपी रहती हैं, ऐप उसी से बात करता है।

## एक बार का सेटअप
1. dash.cloudflare.com पर मुफ़्त अकाउंट बनाएँ -> Workers & Pages -> Create -> "Hello World" Worker, नाम `raah-saathi`, Deploy।
2. Edit code दबाएँ, `worker/worker.js` की पूरी सामग्री चिपकाएँ, Deploy।
3. Worker -> Settings -> Variables and Secrets में जोड़ें:
   - `GEMINI_KEY` (Secret): aistudio.google.com की key
   - `GROK_KEY` (Secret): console.x.ai की key (वैकल्पिक)
   - `GROK_MODEL` (Text): docs.x.ai पर देखा हुआ तस्वीर समझने वाला मॉडल नाम (वैकल्पिक)
   - `ALLOWED_ORIGIN` (Text): https://आपका-यूज़रनेम.github.io  (आख़िर में / या पाथ नहीं)
4. Worker का लिंक (https://raah-saathi.xxxx.workers.dev) कॉपी करें।
5. `index.html` में `const PROXY='';` ढूँढें, लिंक वहाँ रखें: `const PROXY='https://raah-saathi.xxxx.workers.dev';`
6. `worker` फ़ोल्डर छोड़कर बाक़ी फाइलें GitHub में Upload करें।
अब किसी फोन में key डालने की ज़रूरत नहीं।

## v5 बदलाव
- दूरी फुट और कदम दोनों में। लिंक अब `config.js` में रखें (`window.PROXY='...'`), `index.html` में नहीं।
- आवाज़ से कैलिब्रेशन: सामने की चीज़ की असली दूरी जानकर बोलें, जैसे "सबसे पास की चीज़ 6 फुट पर है, कैलिब्रेट करो"।
