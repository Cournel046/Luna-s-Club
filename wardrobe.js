(function (global) {
  'use strict';

  // =========================================================================
  // 62 HANDCRAFTED SVG WEARABLE ITEMS ACROSS 5 CATEGORIES
  // Coordinates tailored to Luna's full-body viewBox="0 0 240 270"
  // =========================================================================
  const CATEGORIES = [
    { id: 'outfit', label: 'Dresses', icon: '👗' },
    { id: 'hat',    label: 'Hats',    icon: '👑' },
    { id: 'face',   label: 'Face',    icon: '😎' },
    { id: 'neck',   label: 'Neck',    icon: '🎀' },
    { id: 'prop',   label: 'Props',   icon: '🪄' },
    { id: 'stage',  label: 'Stage',   icon: '🌙' }
  ];

  const STAGE_BACKDROPS = [
    {
      id: 'moonlit',
      name: 'Moonlit Club',
      icon: '🌙',
      bg: 'radial-gradient(circle at 50% 25%, #37267a 0%, #161347 58%, #0a0d2c 100%)',
      canvasColors: ['#37267a', '#161347', '#0a0d2c'],
      comment: 'Classic moonlit vibes — named after me! 🌙'
    },
    {
      id: 'boutique',
      name: 'Pink Boutique',
      icon: '🩰',
      bg: 'radial-gradient(circle at 50% 22%, #6d2c62 0%, #3d1b49 58%, #210e2d 100%)',
      canvasColors: ['#6d2c62', '#3d1b49', '#210e2d'],
      comment: 'Welcome to Luna’s VIP fashion studio! 💅✨'
    },
    {
      id: 'runway',
      name: 'Starlight Runway',
      icon: '🌟',
      bg: 'radial-gradient(circle at 50% 15%, #5b4319 0%, #24194a 55%, #0e0b24 100%)',
      canvasColors: ['#5b4319', '#24194a', '#0e0b24'],
      comment: 'Flashbulbs ready? I was born for the catwalk! 📸'
    },
    {
      id: 'garden',
      name: 'Fairy Garden',
      icon: '🌸',
      bg: 'radial-gradient(circle at 50% 25%, #205c5c 0%, #153547 58%, #0c1b2e 100%)',
      canvasColors: ['#205c5c', '#153547', '#0c1b2e'],
      comment: 'Butterfly hunting in full couture! 🦋🌸'
    },
    {
      id: 'cozy',
      name: 'Cozy Cloud Room',
      icon: '☁️',
      bg: 'radial-gradient(circle at 50% 20%, #4b3d85 0%, #29235c 58%, #16133a 100%)',
      canvasColors: ['#4b3d85', '#29235c', '#16133a'],
      comment: 'Soft blankets and 14-hour nap energy ☁️💤'
    },
    {
      id: 'sunset',
      name: 'Peach Sunset',
      icon: '🌅',
      bg: 'radial-gradient(circle at 50% 22%, #8a3d5a 0%, #492352 58%, #1d1236 100%)',
      canvasColors: ['#8a3d5a', '#492352', '#1d1236'],
      comment: 'Golden hour makes my amber eyes glow! ✨'
    }
  ];

  // Note: items can specify `back` (rendered behind body, e.g. wings/cape) and `svg` (rendered in slot)
  const ITEMS = {
    // -----------------------------------------------------------------------
    // 1. DRESSES & OUTFITS (18 items)
    // -----------------------------------------------------------------------
    outfit: [
      {
        id: 'princess', name: 'Princess Gown', icon: '👑', act: 'twirl',
        comment: 'Your Royal Fluffiness has arrived! 👑💖',
        back: '<path d="M70 198 Q50 245 45 256 L195 256 Q190 245 170 198 Z" fill="#f78bb9" opacity=".88"/>',
        svg: '<path d="M84 164 Q120 176 156 164 L167 195 Q188 228 184 248 Q152 260 120 256 Q88 260 56 248 Q52 228 73 195 Z" fill="url(#gPinkSilk)" stroke="#e0659c" stroke-width="2"/>' +
             '<path d="M84 166 Q120 182 156 166" fill="none" stroke="#fff0f6" stroke-width="4" stroke-linecap="round"/>' +
             '<path d="M62 243 Q80 232 95 246 Q110 232 120 246 Q130 232 145 246 Q160 232 178 243" fill="none" stroke="#ffe5f0" stroke-width="3"/>' +
             '<circle cx="120" cy="186" r="6" fill="#ffe27a" stroke="#d99b1e" stroke-width="1.5"/>'
      },
      {
        id: 'tutu', name: 'Starlight Tutu', icon: '🩰', act: 'twirl',
        comment: 'Watch my 1st-birthday pirouette! 🩰✨',
        svg: '<path d="M86 166 Q120 178 154 166 L158 202 L82 202 Z" fill="#ff9ec8" stroke="#e46da4" stroke-width="1.8"/>' +
             '<path d="M78 202 Q52 214 54 234 Q74 244 88 232 Q104 248 120 234 Q136 248 152 232 Q166 244 186 234 Q188 214 162 202 Z" fill="#ffd1e8" fill-opacity=".92" stroke="#ff8cbf" stroke-width="2"/>' +
             '<path d="M82 204 Q120 214 158 204" fill="none" stroke="#ffe27a" stroke-width="3.5"/>' +
             '<text x="92" y="226" font-size="11">✨</text><text x="136" y="226" font-size="11">✨</text>'
      },
      {
        id: 'strawberry', name: 'Berry Sundress', icon: '🍓', act: 'hop',
        comment: 'Sweet as a strawberry, twice as dramatic! 🍓',
        svg: '<path d="M86 166 L154 166 L176 244 Q120 258 64 244 Z" fill="#ff6f8b" stroke="#d84866" stroke-width="2"/>' +
             '<path d="M86 166 Q120 180 154 166" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round"/>' +
             '<circle cx="96" cy="202" r="3" fill="#ffe89e"/><circle cx="120" cy="214" r="3" fill="#ffe89e"/><circle cx="144" cy="200" r="3" fill="#ffe89e"/>' +
             '<circle cx="88" cy="232" r="3" fill="#ffe89e"/><circle cx="112" cy="238" r="3" fill="#ffe89e"/><circle cx="148" cy="230" r="3" fill="#ffe89e"/>' +
             '<path d="M98 164 L108 175 L120 165 L132 175 L142 164 Z" fill="#63c778"/>'
      },
      {
        id: 'hoodie', name: 'Lavender Hoodie', icon: '💜', act: 'lick',
        comment: 'Certified cozy hoodie gremlin mode 💜',
        svg: '<path d="M78 164 Q120 176 162 164 Q182 192 176 242 Q120 254 64 242 Q58 192 78 164 Z" fill="#a88ef5" stroke="#7d61cc" stroke-width="2"/>' +
             '<path d="M94 214 L146 214 L140 238 L100 238 Z" fill="#9275e6" stroke="#7d61cc" stroke-width="1.5"/>' +
             '<path d="M108 170 L106 198 M132 170 L134 198" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>' +
             '<circle cx="106" cy="200" r="3" fill="#ffe27a"/><circle cx="134" cy="200" r="3" fill="#ffe27a"/>'
      },
      {
        id: 'sailor', name: 'Moon Sailor', icon: '⚓', act: 'strut',
        comment: 'Captain Luna reporting for treat duty! ⚓🌙',
        svg: '<path d="M84 165 L156 165 L170 244 Q120 256 70 244 Z" fill="#f7f9ff" stroke="#3152a8" stroke-width="2"/>' +
             '<path d="M78 165 L120 202 L162 165 L154 186 L120 212 L86 186 Z" fill="#2e52b5"/>' +
             '<path d="M84 170 L120 200 L156 170" fill="none" stroke="#fff" stroke-width="2"/>' +
             '<path d="M74 222 L166 222 L170 244 Q120 256 70 244 Z" fill="#2e52b5"/>' +
             '<path d="M120 198 L110 212 L120 208 L130 212 Z" fill="#ff5478"/>' +
             '<circle cx="120" cy="197" r="5" fill="#ff5478"/>'
      },
      {
        id: 'bee', name: 'Bumblebee Suit', icon: '🐝', act: 'hop',
        comment: 'Bzzzz! Wait, do bees get tuna? 🐝🐟',
        back: '<ellipse cx="70" cy="186" rx="22" ry="12" transform="rotate(-24 70 186)" fill="rgba(225,248,255,.72)" stroke="#bce5ff" stroke-width="1.5"/>' +
              '<ellipse cx="170" cy="186" rx="22" ry="12" transform="rotate(24 170 186)" fill="rgba(225,248,255,.72)" stroke="#bce5ff" stroke-width="1.5"/>',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 170 242 Q120 254 70 242 Q60 202 78 166 Z" fill="#ffd84d" stroke="#d4a017" stroke-width="2"/>' +
             '<path d="M70 194 Q120 202 170 194" fill="none" stroke="#2c2233" stroke-width="10"/>' +
             '<path d="M68 220 Q120 228 172 220" fill="none" stroke="#2c2233" stroke-width="10"/>'
      },
      {
        id: 'cape', name: 'Royal Velvet Cape', icon: '🧥', act: 'strut',
        comment: 'Bow down, peasants. Bring snacks. 👑🧥',
        back: '<path d="M74 164 Q44 212 48 256 Q120 264 192 256 Q196 212 166 164 Z" fill="#a81d44" stroke="#6d0e28" stroke-width="2"/>',
        svg: '<path d="M76 162 Q120 178 164 162 Q170 178 158 186 Q120 198 82 186 Q70 178 76 162 Z" fill="#fff8f0" stroke="#e4d6c5" stroke-width="1.5"/>' +
             '<circle cx="96" cy="176" r="2.2" fill="#2c1d24"/><circle cx="120" cy="182" r="2.2" fill="#2c1d24"/><circle cx="144" cy="176" r="2.2" fill="#2c1d24"/>' +
             '<circle cx="120" cy="171" r="6" fill="#f6c453" stroke="#b57f14" stroke-width="1.5"/>'
      },
      {
        id: 'rainbow', name: 'Rainbow Sweater', icon: '🌈', act: 'hop',
        comment: '100% pure serotonin fluff! 🌈✨',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 172 242 Q120 254 68 242 Q60 202 78 166 Z" fill="url(#gRainbow)" stroke="#ffffffaa" stroke-width="2"/>' +
             '<path d="M82 166 Q120 177 158 166" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
             '<path d="M72 238 Q120 248 168 238" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
      },
      {
        id: 'kimono', name: 'Sakura Kimono', icon: '🌸', act: 'tilt',
        comment: 'So elegant! Let me lick my paw gracefully 🌸',
        svg: '<path d="M76 166 L164 166 L180 244 Q120 256 60 244 Z" fill="#8ce2d0" stroke="#4da896" stroke-width="2"/>' +
             '<path d="M84 166 L138 214 M156 166 L102 214" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
             '<rect x="68" y="206" width="104" height="19" rx="5" fill="#ff7ca8" stroke="#d45280" stroke-width="1.6"/>' +
             '<rect x="111" y="204" width="18" height="23" rx="4" fill="#ffe27a"/>' +
             '<text x="76" y="240" font-size="13">🌸</text><text x="148" y="240" font-size="13">🌸</text>'
      },
      {
        id: 'witch', name: 'Starry Witch Cloak', icon: '🧙‍♀️', act: 'twirl',
        comment: 'Abracadabra... turn cucumbers into fish! ✨🐟',
        back: '<path d="M74 166 Q48 214 52 254 Q120 262 188 254 Q192 214 166 166 Z" fill="#2c1654" stroke="#532d94" stroke-width="2"/>',
        svg: '<path d="M80 165 Q120 178 160 165 L176 244 Q120 256 64 244 Z" fill="#3c1e70" stroke="#7d4fd1" stroke-width="2"/>' +
             '<path d="M78 165 Q120 184 162 165" fill="none" stroke="#f6c453" stroke-width="3"/>' +
             '<text x="86" y="210" font-size="13">⭐</text><text x="138" y="220" font-size="12">🌙</text><text x="108" y="238" font-size="11">✨</text>'
      },
      {
        id: 'fairy', name: 'Moon Fairy', icon: '🧚', act: 'twirl',
        comment: 'Sprinkling moon dust everywhere! 🧚✨',
        back: '<path d="M96 190 C44 136 22 184 56 208 C32 224 58 252 94 222 Z" fill="rgba(182,235,255,.68)" stroke="#fff" stroke-width="1.8"/>' +
              '<path d="M144 190 C196 136 218 184 184 208 C208 224 182 252 146 222 Z" fill="rgba(182,235,255,.68)" stroke="#fff" stroke-width="1.8"/>',
        svg: '<path d="M86 166 Q120 178 154 166 L176 244 Q152 232 138 248 Q120 232 102 248 Q88 232 64 244 Z" fill="url(#gFairy)" stroke="#88d8f7" stroke-width="2"/>' +
             '<circle cx="120" cy="186" r="5" fill="#fff6a9"/>'
      },
      {
        id: 'pajamas', name: 'Cloud Pajamas', icon: '☁️', act: 'stretch',
        comment: 'Nap schedule: 23 hours a day ☁️😴',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 172 244 Q120 254 68 244 Q60 202 78 166 Z" fill="#82b8ff" stroke="#538fe0" stroke-width="2"/>' +
             '<line x1="120" y1="171" x2="120" y2="246" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/>' +
             '<text x="80" y="204" font-size="13">☁️</text><text x="138" y="206" font-size="12">🌙</text>' +
             '<text x="86" y="234" font-size="12">⭐</text><text x="138" y="236" font-size="13">☁️</text>'
      },
      {
        id: 'overalls', name: 'Denim Overalls', icon: '👖', act: 'hop',
        comment: 'Ready to help garden (and dig up plants)! 🪴',
        svg: '<path d="M78 166 Q120 176 162 166 L172 242 Q120 254 68 242 Z" fill="#fff6d6" stroke="#dfd2a8" stroke-width="1.5"/>' +
             '<path d="M90 167 L98 167 L100 198 L90 198 Z M142 167 L150 167 L150 198 L140 198 Z" fill="#4672b8"/>' +
             '<path d="M74 196 L166 196 L172 242 Q120 254 68 242 Z" fill="#4672b8" stroke="#2d508a" stroke-width="2"/>' +
             '<rect x="102" y="204" width="36" height="22" rx="4" fill="#3a62a3" stroke="#7aa4e6" stroke-width="1.5"/>' +
             '<circle cx="95" cy="198" r="3.2" fill="#f6c453"/><circle cx="145" cy="198" r="3.2" fill="#f6c453"/>'
      },
      {
        id: 'tuxedo', name: 'Cat Tuxedo', icon: '🤵', act: 'strut',
        comment: 'CEO of knocking things off tables 🤵💼',
        svg: '<path d="M78 165 Q120 176 162 165 Q178 202 170 244 Q120 254 70 244 Q62 202 78 165 Z" fill="#202030" stroke="#3c3c54" stroke-width="2"/>' +
             '<polygon points="104,168 136,168 120,224" fill="#ffffff"/>' +
             '<circle cx="120" cy="196" r="2.5" fill="#202030"/><circle cx="120" cy="208" r="2.5" fill="#202030"/>' +
             '<polygon points="120,174 108,168 108,180" fill="#ff4c70"/><polygon points="120,174 132,168 132,180" fill="#ff4c70"/>'
      },
      {
        id: 'angel', name: 'Angel Robe', icon: '😇', act: 'tilt',
        comment: 'Wait... who knocked that cup over? Not me 😇',
        back: '<path d="M94 186 C48 148 34 198 62 224 C74 232 90 224 96 212 Z" fill="#fffdf5" stroke="#f0d98c" stroke-width="2"/>' +
              '<path d="M146 186 C192 148 206 198 178 224 C166 232 150 224 144 212 Z" fill="#fffdf5" stroke="#f0d98c" stroke-width="2"/>',
        svg: '<path d="M84 166 Q120 178 156 166 L174 246 Q120 258 66 246 Z" fill="#fffdf5" stroke="#f0d98c" stroke-width="2"/>' +
             '<path d="M80 202 Q120 212 160 202" fill="none" stroke="#f6c453" stroke-width="4"/>' +
             '<path d="M70 240 Q120 250 170 240" fill="none" stroke="#f6c453" stroke-width="3"/>'
      },
      {
        id: 'cheongsam', name: 'Ruby Silk Dress', icon: '🏮', act: 'twirl',
        comment: 'Feeling glamorous in ruby & gold! 🏮✨',
        svg: '<path d="M84 165 Q120 176 156 165 L170 245 Q120 256 70 245 Z" fill="#d92b54" stroke="#9e1738" stroke-width="2"/>' +
             '<path d="M98 168 Q120 184 144 192" fill="none" stroke="#f6c453" stroke-width="2.6"/>' +
             '<circle cx="114" cy="176" r="2.2" fill="#f6c453"/><circle cx="128" cy="184" r="2.2" fill="#f6c453"/>' +
             '<path d="M74 238 Q120 248 166 238" fill="none" stroke="#f6c453" stroke-width="3"/>'
      },
      {
        id: 'sweater', name: 'Cream Knit Sweater', icon: '🧶', act: 'lick',
        comment: 'Softest knit for the fluffiest cat 🧶🤍',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 172 242 Q120 254 68 242 Q60 202 78 166 Z" fill="#f9ead3" stroke="#d8be98" stroke-width="2"/>' +
             '<path d="M96 174 Q102 190 96 206 Q90 222 96 238 M120 174 Q126 190 120 206 Q114 222 120 238 M144 174 Q150 190 144 206 Q138 222 144 238" fill="none" stroke="#dfc6a1" stroke-width="2.5"/>'
      },
      {
        id: 'polka', name: 'Polka-Dot Dress', icon: '🎀', act: 'twirl',
        comment: 'Retro cute and ready for birthday cake! 🎂🎀',
        svg: '<path d="M85 166 L155 166 L178 245 Q120 258 62 245 Z" fill="#ff73a6" stroke="#d64a7e" stroke-width="2"/>' +
             '<circle cx="96" cy="190" r="5" fill="#fff"/><circle cx="120" cy="196" r="5" fill="#fff"/><circle cx="144" cy="190" r="5" fill="#fff"/>' +
             '<circle cx="84" cy="222" r="5.5" fill="#fff"/><circle cx="108" cy="228" r="5.5" fill="#fff"/><circle cx="134" cy="228" r="5.5" fill="#fff"/><circle cx="156" cy="220" r="5.5" fill="#fff"/>'
      }
    ],

    // -----------------------------------------------------------------------
    // 2. HATS & HEADWEAR (14 items)
    // -----------------------------------------------------------------------
    hat: [
      {
        id: 'party', name: 'Party Hat', icon: '🎉', act: 'hop',
        comment: 'Happy 12 months (1 whole year!) to MEEE! 🎉🎂',
        svg: '<polygon points="120,6 96,66 146,66" fill="#ff7ab6" stroke="#d9528f" stroke-width="1.5"/>' +
             '<path d="M104,44l30-8M100,56l40-10" stroke="#fff" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>' +
             '<circle cx="120" cy="8" r="7.5" fill="#ffe27a"/>'
      },
      {
        id: 'crown', name: 'Royal Crown', icon: '👑', act: 'strut',
        comment: 'Queen Luna of the Moonlit Kingdom 👑✨',
        svg: '<path d="M90 65 L95 30 L112 50 L120 22 L128 50 L145 30 L150 65 Z" fill="url(#crownGold)" stroke="#c78d1c" stroke-width="2" stroke-linejoin="round"/>' +
             '<circle cx="120" cy="44" r="4" fill="#ff5e9c"/><circle cx="103" cy="54" r="3" fill="#7be0ff"/><circle cx="137" cy="54" r="3" fill="#7be0ff"/>'
      },
      {
        id: 'flowers', name: 'Flower Crown', icon: '🌼', act: 'tilt',
        comment: 'Spring princess energy all year long 🌼🌸',
        svg: '<path d="M78 66 Q120 52 162 66" fill="none" stroke="#5cc474" stroke-width="6" stroke-linecap="round"/>' +
             '<circle cx="88" cy="63" r="8" fill="#ff9cc2"/><circle cx="88" cy="63" r="3" fill="#ffe27a"/>' +
             '<circle cx="108" cy="57" r="9" fill="#ffe87a"/><circle cx="108" cy="57" r="3.5" fill="#ff8c69"/>' +
             '<circle cx="132" cy="57" r="9" fill="#c7a6ff"/><circle cx="132" cy="57" r="3.5" fill="#fff"/>' +
             '<circle cx="152" cy="63" r="8" fill="#92e3ff"/><circle cx="152" cy="63" r="3" fill="#ffe27a"/>'
      },
      {
        id: 'sunhat', name: 'Straw Sun Hat', icon: '👒', act: 'twirl',
        comment: 'Vacation mode: sunbathing by the window ☀️👒',
        svg: '<ellipse cx="120" cy="64" rx="58" ry="12" fill="#f4d58d" stroke="#c9a24f" stroke-width="2"/>' +
             '<path d="M88 62 Q92 32 120 32 Q148 32 152 62 Z" fill="#f7de9c" stroke="#c9a24f" stroke-width="2"/>' +
             '<path d="M89 56 Q120 63 151 56" fill="none" stroke="#ff7aa8" stroke-width="6"/>' +
             '<circle cx="146" cy="57" r="5" fill="#ff548e"/>'
      },
      {
        id: 'witchhat', name: 'Witch Hat', icon: '🎩', act: 'twirl',
        comment: 'Spooky cute! Casting a spell for extra treats 🧙‍♀️',
        svg: '<ellipse cx="120" cy="64" rx="54" ry="11" fill="#2d1757" stroke="#5f37a8" stroke-width="2"/>' +
             '<path d="M90 62 L116 10 L138 22 L150 62 Z" fill="#3a1f70" stroke="#5f37a8" stroke-width="2"/>' +
             '<path d="M93 56 Q120 62 147 56" fill="none" stroke="#f6c453" stroke-width="5"/>' +
             '<rect x="114" y="51" width="12" height="10" rx="2" fill="none" stroke="#ffe57f" stroke-width="2.5"/>'
      },
      {
        id: 'chef', name: 'Chef Hat', icon: '👨‍🍳', act: 'lick',
        comment: 'Chef Luna recommends: 100% salmon! 👨‍🍳🐟',
        svg: '<rect x="94" y="46" width="52" height="18" rx="4" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.8"/>' +
             '<circle cx="96" cy="40" r="14" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.5"/>' +
             '<circle cx="120" cy="32" r="18" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.5"/>' +
             '<circle cx="144" cy="40" r="14" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.5"/>' +
             '<rect x="95" y="45" width="50" height="15" fill="#ffffff"/>'
      },
      {
        id: 'beanie', name: 'Pom Beanie', icon: '🧶', act: 'tilt',
        comment: 'Warm ears, happy purrs! 🧶❄️',
        svg: '<path d="M84 64 Q88 26 120 26 Q152 26 156 64 Z" fill="#ff7d9d" stroke="#d65375" stroke-width="2"/>' +
             '<rect x="81" y="55" width="78" height="13" rx="6" fill="#ff9eb8" stroke="#d65375" stroke-width="1.8"/>' +
             '<circle cx="120" cy="22" r="10" fill="#fff5e6" stroke="#e2d1ba" stroke-width="1.5"/>'
      },
      {
        id: 'sailorcap', name: 'Sailor Cap', icon: '⚓', act: 'strut',
        comment: 'Ahoy! Permission to board your lap? ⚓',
        svg: '<path d="M90 60 Q120 40 150 60 L144 66 Q120 62 96 66 Z" fill="#ffffff" stroke="#3152a8" stroke-width="2"/>' +
             '<path d="M95 58 Q120 52 145 58" fill="none" stroke="#2e52b5" stroke-width="5"/>' +
             '<circle cx="120" cy="49" r="4" fill="#f6c453"/>'
      },
      {
        id: 'bunny', name: 'Bunny Ears', icon: '🐰', act: 'hop',
        comment: 'Wait... am I a cat or a bunny now? *hop* 🐰',
        svg: '<ellipse cx="102" cy="28" rx="10" ry="26" transform="rotate(-10 102 28)" fill="#fff" stroke="#e0daf2" stroke-width="2"/>' +
             '<ellipse cx="102" cy="30" rx="5" ry="18" transform="rotate(-10 102 30)" fill="#ffb5cc"/>' +
             '<ellipse cx="138" cy="28" rx="10" ry="26" transform="rotate(10 138 28)" fill="#fff" stroke="#e0daf2" stroke-width="2"/>' +
             '<ellipse cx="138" cy="30" rx="5" ry="18" transform="rotate(10 138 30)" fill="#ffb5cc"/>'
      },
      {
        id: 'halo', name: 'Angel Halo', icon: '😇', act: 'tilt',
        comment: '100% innocent! Never scratched a couch ever 😇',
        svg: '<ellipse cx="120" cy="26" rx="34" ry="8" fill="none" stroke="#ffe57f" stroke-width="5"/>' +
             '<ellipse cx="120" cy="26" rx="34" ry="8" fill="none" stroke="#fff8d6" stroke-width="2"/>'
      },
      {
        id: 'beret', name: 'Parisian Beret', icon: '🎨', act: 'strut',
        comment: 'Bonjour! Paint me like a French kitty 🎨🇫🇷',
        svg: '<path d="M84 62 Q78 36 122 36 Q160 36 154 60 Q120 68 84 62 Z" fill="#e64e78" stroke="#b32d53" stroke-width="2"/>' +
             '<path d="M122 36 L126 27" stroke="#b32d53" stroke-width="3.5" stroke-linecap="round"/>'
      },
      {
        id: 'tiara', name: 'Moon Tiara', icon: '💎', act: 'twirl',
        comment: 'Sparkling brighter than the stars! 💎🌙',
        svg: '<path d="M90 64 Q105 42 120 34 Q135 42 150 64 Q120 58 90 64 Z" fill="none" stroke="#d8ecff" stroke-width="3.5"/>' +
             '<circle cx="120" cy="38" r="5.5" fill="#8ae3ff" stroke="#fff" stroke-width="1.5"/>' +
             '<circle cx="104" cy="52" r="3.5" fill="#ffb8e6"/><circle cx="136" cy="52" r="3.5" fill="#ffb8e6"/>'
      },
      {
        id: 'frog', name: 'Froggy Hat', icon: '🐸', act: 'hop',
        comment: 'Ribbit... I mean meow! 🐸💚',
        svg: '<path d="M82 64 Q88 34 120 34 Q152 34 158 64 Z" fill="#6cd47a" stroke="#3fa14d" stroke-width="2"/>' +
             '<ellipse cx="120" cy="64" rx="46" ry="7" fill="#7ee38b" stroke="#3fa14d" stroke-width="1.8"/>' +
             '<circle cx="98" cy="34" r="10" fill="#6cd47a" stroke="#3fa14d" stroke-width="2"/>' +
             '<circle cx="98" cy="34" r="5" fill="#fff"/><circle cx="98" cy="34" r="2.5" fill="#1d2228"/>' +
             '<circle cx="142" cy="34" r="10" fill="#6cd47a" stroke="#3fa14d" stroke-width="2"/>' +
             '<circle cx="142" cy="34" r="5" fill="#fff"/><circle cx="142" cy="34" r="2.5" fill="#1d2228"/>'
      },
      {
        id: 'bowhead', name: 'Giant Hair Bow', icon: '🎀', act: 'twirl',
        comment: 'The bigger the bow, the cuter the cat! 🎀💖',
        svg: '<path d="M120 56 C100 32 76 42 84 62 C92 72 112 64 120 56 Z" fill="#ff5e9c" stroke="#c93670" stroke-width="2"/>' +
             '<path d="M120 56 C140 32 164 42 156 62 C148 72 128 64 120 56 Z" fill="#ff5e9c" stroke="#c93670" stroke-width="2"/>' +
             '<circle cx="120" cy="57" r="8" fill="#ff9cc2" stroke="#c93670" stroke-width="2"/>'
      }
    ],

    // -----------------------------------------------------------------------
    // 3. EYEWEAR & FACE PROPS (10 items)
    // -----------------------------------------------------------------------
    face: [
      {
        id: 'shades', name: 'Cool Shades', icon: '😎', act: 'strut',
        comment: 'Too cool for cucumbers 😎✨',
        svg: '<rect x="78" y="96" width="36" height="24" rx="10" fill="#15122b"/>' +
             '<rect x="126" y="96" width="36" height="24" rx="10" fill="#15122b"/>' +
             '<path d="M114 105h12" stroke="#15122b" stroke-width="4"/>' +
             '<path d="M84 103l12-4M132 103l12-4" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>'
      },
      {
        id: 'heartglasses', name: 'Heart Glasses', icon: '💕', act: 'twirl',
        comment: 'Seeing the world through love hearts! 💕',
        svg: '<path d="M96 121 C76 112 74 94 87 94 C93 94 96 99 96 99 C96 99 99 94 105 94 C118 94 116 112 96 121 Z" fill="rgba(255,95,158,.72)" stroke="#ff3884" stroke-width="2.5"/>' +
             '<path d="M144 121 C124 112 122 94 135 94 C141 94 144 99 144 99 C144 99 147 94 153 94 C166 94 164 112 144 121 Z" fill="rgba(255,95,158,.72)" stroke="#ff3884" stroke-width="2.5"/>' +
             '<path d="M113 103 Q120 99 127 103" fill="none" stroke="#ff3884" stroke-width="2.5"/>'
      },
      {
        id: 'starglasses', name: 'Star Glasses', icon: '⭐', act: 'hop',
        comment: 'Superstar Luna signing paw-tographs! ⭐',
        svg: '<polygon points="96,89 101,101 114,102 104,110 107,123 96,116 85,123 88,110 78,102 91,101" fill="rgba(255,214,84,.72)" stroke="#e09b14" stroke-width="2.2"/>' +
             '<polygon points="144,89 149,101 162,102 152,110 155,123 144,116 133,123 136,110 126,102 139,101" fill="rgba(255,214,84,.72)" stroke="#e09b14" stroke-width="2.2"/>' +
             '<line x1="112" y1="106" x2="128" y2="106" stroke="#e09b14" stroke-width="2.8"/>'
      },
      {
        id: 'nerd', name: 'Scholar Specs', icon: '🤓', act: 'tilt',
        comment: 'Studying orthodontics like a good kitty! 🤓📚',
        svg: '<circle cx="96" cy="108" r="18" fill="rgba(255,255,255,.15)" stroke="#3b2f4a" stroke-width="3.2"/>' +
             '<circle cx="144" cy="108" r="18" fill="rgba(255,255,255,.15)" stroke="#3b2f4a" stroke-width="3.2"/>' +
             '<path d="M114 107 Q120 103 126 107" fill="none" stroke="#3b2f4a" stroke-width="3.2"/>' +
             '<line x1="78" y1="106" x2="66" y2="103" stroke="#3b2f4a" stroke-width="3"/>' +
             '<line x1="162" y1="106" x2="174" y2="103" stroke="#3b2f4a" stroke-width="3"/>'
      },
      {
        id: 'monocle', name: 'Fancy Monocle', icon: '🧐', act: 'strut',
        comment: 'Hmm yes, exquisite gourmet tuna indeed 🧐',
        svg: '<circle cx="144" cy="108" r="18" fill="rgba(255,244,196,.2)" stroke="#f6c453" stroke-width="3"/>' +
             '<path d="M162 112 Q170 132 156 154" fill="none" stroke="#f6c453" stroke-width="2" stroke-dasharray="2 2"/>'
      },
      {
        id: 'cateye', name: 'Glam Cat-Eye', icon: '🕶️', act: 'strut',
        comment: 'Cat-eye shades on an actual cat? Iconic! 🕶️💅',
        svg: '<path d="M74 96 L114 102 Q112 122 94 120 Q78 118 74 96 Z" fill="#2b123f" stroke="#ff7ec4" stroke-width="2.5"/>' +
             '<path d="M166 96 L126 102 Q128 122 146 120 Q162 118 166 96 Z" fill="#2b123f" stroke="#ff7ec4" stroke-width="2.5"/>' +
             '<line x1="114" y1="104" x2="126" y2="104" stroke="#ff7ec4" stroke-width="3"/>'
      },
      {
        id: 'sleepmask', name: 'Satin Sleep Mask', icon: '😴', act: 'stretch',
        comment: 'Do not disturb unless holding treats 😴💗',
        svg: '<path d="M74 104 Q96 90 120 100 Q144 90 166 104 Q166 124 144 124 Q130 124 120 116 Q110 124 96 124 Q74 124 74 104 Z" fill="#ffa1c5" stroke="#d96794" stroke-width="2"/>' +
             '<path d="M88 112 Q96 117 104 112 M136 112 Q144 117 152 112" fill="none" stroke="#823456" stroke-width="2.2" stroke-linecap="round"/>'
      },
      {
        id: 'visor', name: 'Neon Cyber Visor', icon: '🤖', act: 'strut',
        comment: 'Cyber-Luna 2077 online! Meow protocol active 🤖✨',
        svg: '<rect x="74" y="96" width="92" height="24" rx="11" fill="rgba(22, 235, 255, 0.52)" stroke="#00f0ff" stroke-width="2.5"/>' +
             '<line x1="84" y1="104" x2="156" y2="104" stroke="#ffffff" stroke-width="2.5" opacity=".7" stroke-linecap="round"/>'
      },
      {
        id: 'bandaid', name: 'Kawaii Cheek Patch', icon: '🩹', act: 'lick',
        comment: 'Battle scar from fighting a cardboard box 🩹😼',
        svg: '<g transform="rotate(-14 156 126)"><rect x="142" y="120" width="26" height="12" rx="6" fill="#ffd1b3" stroke="#e09d75" stroke-width="1.5"/>' +
             '<rect x="150" y="121" width="10" height="10" rx="2" fill="#ffe6d6"/>' +
             '<circle cx="146" cy="126" r="1.2" fill="#d98b62"/><circle cx="164" cy="126" r="1.2" fill="#d98b62"/></g>'
      },
      {
        id: 'stickers', name: 'Star Cheek Stickers', icon: '✨', act: 'hop',
        comment: 'Extra sparkly cheeks for birthday photos! ✨',
        svg: '<text x="72" y="133" font-size="14">⭐</text><text x="153" y="133" font-size="14">💗</text>'
      }
    ],

    // -----------------------------------------------------------------------
    // 4. NECKWEAR & COLLARS (10 items)
    // -----------------------------------------------------------------------
    neck: [
      {
        id: 'bow', name: 'Pink Bow Tie', icon: '🎀', act: 'tilt',
        comment: 'Dapper, polite, and slightly chaotic 🎀',
        svg: '<polygon points="120,164 96,153 96,175" fill="#ff6b9e" stroke="#d94b7d" stroke-width="1.6" stroke-linejoin="round"/>' +
             '<polygon points="120,164 144,153 144,175" fill="#ff6b9e" stroke="#d94b7d" stroke-width="1.6" stroke-linejoin="round"/>' +
             '<circle cx="120" cy="164" r="6" fill="#ffd1e1" stroke="#d94b7d" stroke-width="1.6"/>'
      },
      {
        id: 'bell', name: 'Gold Bell Collar', icon: '🔔', act: 'hop',
        comment: '*jingle jingle* Now you can hear me sneaking! 🔔',
        svg: '<path d="M84 156 Q120 170 156 156" fill="none" stroke="#ff5c7c" stroke-width="7" stroke-linecap="round"/>' +
             '<circle cx="120" cy="171" r="8" fill="#ffe27a" stroke="#cf961d" stroke-width="1.8"/>' +
             '<circle cx="120" cy="173" r="2.2" fill="#8f620a"/><line x1="115" y1="173" x2="125" y2="173" stroke="#8f620a" stroke-width="1.5"/>'
      },
      {
        id: 'pearls', name: 'Pearl Necklace', icon: '🦪', act: 'strut',
        comment: 'Old-money kitten elegance 🦪✨',
        svg: '<circle cx="88" cy="159" r="4.5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="98" cy="164" r="4.8" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="109" cy="168" r="5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="120" cy="170" r="5.3" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="131" cy="168" r="5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="142" cy="164" r="4.8" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="152" cy="159" r="4.5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>'
      },
      {
        id: 'scarf', name: 'Cozy Red Scarf', icon: '🧣', act: 'lick',
        comment: 'Snug as a fluff in a rug! 🧣❄️',
        svg: '<path d="M80 156 Q120 174 160 156 Q164 168 156 174 Q120 188 84 174 Q76 168 80 156 Z" fill="#e84364" stroke="#b02541" stroke-width="1.8"/>' +
             '<path d="M134 170 L146 170 L152 206 L136 206 Z" fill="#e84364" stroke="#b02541" stroke-width="1.8"/>' +
             '<line x1="138" y1="186" x2="149" y2="186" stroke="#ffe27a" stroke-width="3"/>'
      },
      {
        id: 'bandana', name: 'Star Bandana', icon: '🌟', act: 'hop',
        comment: 'Ready for adventure! Where are the treats? 🌟',
        svg: '<path d="M82 156 Q120 168 158 156 L120 198 Z" fill="#5b8cff" stroke="#315bc2" stroke-width="2" stroke-linejoin="round"/>' +
             '<text x="113" y="180" font-size="13">⭐</text>'
      },
      {
        id: 'lei', name: 'Flower Lei', icon: '🌺', act: 'twirl',
        comment: 'Aloha! Island kitty vibes 🌺🌴',
        svg: '<circle cx="88" cy="160" r="7" fill="#ff7ab6"/><circle cx="103" cy="167" r="7.5" fill="#ffe27a"/>' +
             '<circle cx="120" cy="171" r="8" fill="#7be0ff"/><circle cx="137" cy="167" r="7.5" fill="#ff9e68"/>' +
             '<circle cx="152" cy="160" r="7" fill="#c79eff"/>' +
             '<circle cx="88" cy="160" r="2.2" fill="#fff"/><circle cx="103" cy="167" r="2.2" fill="#ff6b9e"/>' +
             '<circle cx="120" cy="171" r="2.5" fill="#ffe27a"/><circle cx="137" cy="167" r="2.2" fill="#fff"/><circle cx="152" cy="160" r="2.2" fill="#ffe27a"/>'
      },
      {
        id: 'locket', name: 'Heart Locket', icon: '💛', act: 'tilt',
        comment: 'Keeping my favorite human close to my heart 💛',
        svg: '<path d="M88 156 Q120 174 152 156" fill="none" stroke="#f6c453" stroke-width="2.5"/>' +
             '<path d="M120 184 C108 176 108 166 115 166 C118 166 120 169 120 169 C120 169 122 166 125 166 C132 166 132 176 120 184 Z" fill="#ffe27a" stroke="#c98e1a" stroke-width="1.6"/>'
      },
      {
        id: 'ruff', name: 'Royal Lace Ruff', icon: '👑', act: 'strut',
        comment: 'Very distinguished, very royal! 👑✨',
        svg: '<path d="M76 160 Q86 178 96 166 Q106 184 120 170 Q134 184 144 166 Q154 178 164 160 Q140 166 120 166 Q100 166 76 160 Z" fill="#fff" stroke="#e0d6f5" stroke-width="2"/>'
      },
      {
        id: 'choker', name: 'Moon Choker', icon: '🌙', act: 'twirl',
        comment: 'My signature moon pendant! 🌙💜',
        svg: '<path d="M86 156 Q120 170 154 156" fill="none" stroke="#2c1d59" stroke-width="6" stroke-linecap="round"/>' +
             '<path d="M122 166 A7 7 0 1 0 122 180 A5.2 5.2 0 1 1 122 166 Z" fill="#ffe27a"/>'
      },
      {
        id: 'ribbon', name: 'Satin Ribbon', icon: '🎗️', act: 'hop',
        comment: 'Wrapped up like the best gift ever! 🎁🎀',
        svg: '<path d="M86 157 Q120 170 154 157" fill="none" stroke="#ff96bd" stroke-width="5" stroke-linecap="round"/>' +
             '<path d="M118 166 L106 194 L114 190 L120 168 L126 190 L134 194 L122 166 Z" fill="#ff73a6"/>' +
             '<circle cx="120" cy="166" r="5" fill="#ffd1e1"/>'
      }
    ],

    // -----------------------------------------------------------------------
    // 5. HELD PROPS & TOYS (10 items — positioned cleanly on left side)
    // -----------------------------------------------------------------------
    prop: [
      {
        id: 'wand', name: 'Moon Magic Wand', icon: '🪄', act: 'twirl',
        comment: 'Bibbidi-bobbidi-MEOW! ✨🪄',
        svg: '<line x1="68" y1="226" x2="40" y2="162" stroke="#ffd1e1" stroke-width="4.5" stroke-linecap="round"/>' +
             '<polygon points="40,144 45,156 58,157 48,165 51,178 40,170 29,178 32,165 22,157 35,156" fill="#ffe27a" stroke="#d99a1e" stroke-width="1.6"/>'
      },
      {
        id: 'fish', name: 'Fish Plushie', icon: '🐟', act: 'lick',
        comment: 'Mine! Nobody touch my fishie! 🐟😼',
        svg: '<g transform="rotate(-18 52 214)">' +
             '<ellipse cx="52" cy="214" rx="22" ry="12" fill="#67c7ff" stroke="#2c89c9" stroke-width="2"/>' +
             '<polygon points="72,214 86,204 86,224" fill="#67c7ff" stroke="#2c89c9" stroke-width="2"/>' +
             '<circle cx="42" cy="211" r="2.8" fill="#1d2236"/><path d="M54 206 Q59 214 54 222" fill="none" stroke="#fff" stroke-width="2"/>' +
             '</g>'
      },
      {
        id: 'balloon', name: '"12" Birthday Balloon', icon: '🎈', act: 'hop',
        comment: '12 whole months (1 full year!) of being adorable! 🎈✨',
        svg: '<path d="M64 226 Q50 202 42 178" fill="none" stroke="#fff" stroke-width="1.8"/>' +
             '<ellipse cx="40" cy="150" rx="22" ry="27" fill="#ff6b9e" stroke="#d44276" stroke-width="2"/>' +
             '<ellipse cx="33" cy="140" rx="5" ry="9" fill="rgba(255,255,255,.35)"/>' +
             '<text x="40" y="157" text-anchor="middle" fill="#fff" font-weight="800" font-size="18">12</text>'
      },
      {
        id: 'cupcake', name: 'Birthday Cupcake', icon: '🧁', act: 'lick',
        comment: 'Is this tuna-flavored frosting? *lick* 🧁',
        svg: '<polygon points="36,210 68,210 62,232 42,232" fill="#ff96bd" stroke="#d95f8d" stroke-width="1.8"/>' +
             '<path d="M34 210 Q38 194 52 194 Q66 194 70 210 Z" fill="#fff6e0" stroke="#e6d3ad" stroke-width="1.6"/>' +
             '<circle cx="52" cy="191" r="5" fill="#ff426b"/>' +
             '<circle cx="44" cy="204" r="1.8" fill="#67c7ff"/><circle cx="58" cy="203" r="1.8" fill="#ffe27a"/>'
      },
      {
        id: 'bouquet', name: 'Flower Bouquet', icon: '💐', act: 'tilt',
        comment: 'A bouquet for my favorite human! 💐💗',
        svg: '<polygon points="38,200 68,200 58,236 48,236" fill="#ffd9e8" stroke="#e094b4" stroke-width="1.6"/>' +
             '<circle cx="44" cy="194" r="8" fill="#ff6b9e"/><circle cx="54" cy="188" r="8.5" fill="#ffe27a"/>' +
             '<circle cx="64" cy="195" r="8" fill="#b79cff"/><circle cx="53" cy="198" r="6" fill="#ff9cc2"/>'
      },
      {
        id: 'yarn', name: 'Pink Yarn Ball', icon: '🧶', act: 'hop',
        comment: 'Must. Unravel. Immediately! 🧶🐾',
        svg: '<circle cx="48" cy="236" r="18" fill="#ff7cb0" stroke="#cf4c80" stroke-width="2"/>' +
             '<path d="M34 230 Q48 224 62 234 M36 244 Q50 236 62 246 M44 220 Q40 236 48 252" fill="none" stroke="#ffb8d4" stroke-width="2"/>' +
             '<path d="M64 244 Q76 254 84 246" fill="none" stroke="#ff7cb0" stroke-width="2.5" stroke-linecap="round"/>'
      },
      {
        id: 'boba', name: 'Milk Boba Tea', icon: '🧋', act: 'lick',
        comment: 'Extra boba, 100% sweet milk! 🧋✨',
        svg: '<polygon points="40,192 66,192 62,232 44,232" fill="#f7d7b5" stroke="#c99c72" stroke-width="1.8"/>' +
             '<rect x="38" y="188" width="30" height="6" rx="3" fill="#ff85b3"/>' +
             '<line x1="53" y1="170" x2="53" y2="192" stroke="#ff5c93" stroke-width="4" stroke-linecap="round"/>' +
             '<circle cx="48" cy="226" r="2.6" fill="#3a232b"/><circle cx="54" cy="227" r="2.6" fill="#3a232b"/><circle cx="59" cy="224" r="2.6" fill="#3a232b"/>'
      },
      {
        id: 'guitar', name: 'Mini Guitar', icon: '🎸', act: 'strut',
        comment: 'Anyway, here’s Meow-derwall 🎸🎶',
        svg: '<g transform="rotate(-24 54 206)">' +
             '<rect x="51" y="156" width="6" height="36" fill="#8f5832"/>' +
             '<ellipse cx="54" cy="204" rx="14" ry="12" fill="#f0a856" stroke="#b57028" stroke-width="1.8"/>' +
             '<ellipse cx="54" cy="220" rx="18" ry="15" fill="#f0a856" stroke="#b57028" stroke-width="1.8"/>' +
             '<circle cx="54" cy="208" r="5.5" fill="#4a2b17"/>' +
             '</g>'
      },
      {
        id: 'book', name: 'Ortho Textbook', icon: '📖', act: 'tilt',
        comment: 'Dr. Luna, specialist in purr-thodontics! 📖🦷',
        svg: '<g transform="rotate(-12 52 214)">' +
             '<rect x="34" y="196" width="34" height="38" rx="4" fill="#3b6fd4" stroke="#224999" stroke-width="2"/>' +
             '<rect x="38" y="198" width="4" height="34" fill="#689bff"/>' +
             '<line x1="46" y1="208" x2="62" y2="208" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
             '<line x1="46" y1="216" x2="58" y2="216" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/>' +
             '</g>'
      },
      {
        id: 'camera', name: 'Vintage Camera', icon: '📷', act: 'strut',
        comment: 'Click! Caught you smiling at me! 📷✨',
        svg: '<rect x="34" y="202" width="38" height="26" rx="6" fill="#3a3654" stroke="#fff" stroke-width="1.8"/>' +
             '<rect x="44" y="196" width="14" height="6" rx="2" fill="#ff7ab6"/>' +
             '<circle cx="53" cy="215" r="8" fill="#8ae3ff" stroke="#fff" stroke-width="2"/>' +
             '<circle cx="51" cy="213" r="2.2" fill="#fff"/>'
      }
    ]
  };

  // Count total wearable items
  const TOTAL_WEARABLES =
    ITEMS.outfit.length + ITEMS.hat.length + ITEMS.face.length + ITEMS.neck.length + ITEMS.prop.length;

  function findItem(category, id) {
    if (!id) return null;
    if (category === 'stage') return STAGE_BACKDROPS.find(s => s.id === id) || null;
    const list = ITEMS[category];
    return list ? list.find(it => it.id === id) || null : null;
  }

  // Render full outfit into any Luna SVG instance (#luna, #dress-luna, #gl)
  function applyWardrobeToSVG(svg, outfit) {
    if (!svg || !outfit) return;
    const slots = {
      back:   svg.querySelector('.slot-back'),
      outfit: svg.querySelector('.slot-outfit'),
      neck:   svg.querySelector('.slot-neck'),
      face:   svg.querySelector('.slot-face'),
      hat:    svg.querySelector('.slot-hat'),
      prop:   svg.querySelector('.slot-prop')
    };

    const outfitItem = findItem('outfit', outfit.outfit);
    const hatItem    = findItem('hat',    outfit.hat);
    const faceItem   = findItem('face',   outfit.face);
    const neckItem   = findItem('neck',   outfit.neck);
    const propItem   = findItem('prop',   outfit.prop);

    if (slots.back)   slots.back.innerHTML   = (outfitItem && outfitItem.back) ? outfitItem.back : '';
    if (slots.outfit) slots.outfit.innerHTML = outfitItem ? outfitItem.svg : '';
    if (slots.neck)   slots.neck.innerHTML   = neckItem   ? neckItem.svg   : '';
    if (slots.face)   slots.face.innerHTML   = faceItem   ? faceItem.svg   : '';
    if (slots.hat)    slots.hat.innerHTML    = hatItem    ? hatItem.svg    : '';
    if (slots.prop)   slots.prop.innerHTML   = propItem   ? propItem.svg   : '';
  }

  // Playful style rating calculator based on equipped pieces
  const RATINGS = [
    '10/10 Natural Fluff ✨',
    '11/10 Cute Little Moon 🌙',
    '100/10 Runway Royalty 👑',
    '1000% Fashion Icon 💅',
    '∞/10 Certified Cutie Patootie 💖',
    '9999/10 Vogue Cat Cover Star 📸'
  ];

  function getStyleRating(outfit) {
    const count = ['outfit', 'hat', 'face', 'neck', 'prop'].filter(k => !!outfit[k]).length;
    return RATINGS[Math.min(count, RATINGS.length - 1)];
  }

  // Cute random acts for Strike a Pose / equipping
  const ACTS = [
    { id: 'lick',    label: 'Paw Lick',     line: '*licks paw delicately* Gotta stay spotless! 👅🐾' },
    { id: 'twirl',   label: 'Cute Twirl',   line: 'Spinning so you can see the whole outfit! ✨💃' },
    { id: 'hop',     label: 'Happy Hop',    line: 'Yay!! I love this so much! 🐾💗' },
    { id: 'strut',   label: 'Runway Pose',  line: 'Work it, Luna! Cameras over here! 📸💅' },
    { id: 'tilt',    label: 'Head Tilt',    line: 'Do I look adorable or *purr*-fect? 🐱✨' },
    { id: 'stretch', label: 'Big Stretch',  line: 'Biiiig kitty stretch! Ready for treats ☁️🐾' }
  ];

  global.LunaWardrobe = {
    CATEGORIES,
    STAGE_BACKDROPS,
    ITEMS,
    TOTAL_WEARABLES,
    ACTS,
    findItem,
    applyWardrobeToSVG,
    getStyleRating
  };
})(window);
