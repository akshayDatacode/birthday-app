// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║  ❤️  MISSION 23 – 23 SURPRISES, ONE LOVE STORY                                ║
// ║  This is the ONLY file you need to edit to personalise the whole app.        ║
// ║                                                                              ║
// ║  📸 Photos:  put files in assets/images/…  and write                         ║
// ║              photo: require('../../assets/images/memories/xyz.jpg')          ║
// ║              (leave `null` and a cute emoji placeholder is shown instead)    ║
// ║  🎙️ Audio:   put files in assets/audio/voice/…  and write                    ║
// ║              file: require('../../assets/audio/voice/good-morning.mp3')      ║
// ║  ⚠️ A require() of a file that doesn't exist breaks the build — add the file  ║
// ║     first, then the require().                                               ║
// ╚══════════════════════════════════════════════════════════════════════════════╝
import type {
  Achievement, Exhibit, Gift, HappinessItem, Img, Mission, MuseumRoom, Quiz, QuizId,
  ScheduleItem, SecretLetter, SecretPhoto, VoiceCategory, VoiceNote,
} from './types';

// ───────────────────────────── 1. WHO & WHEN ─────────────────────────────
const herName = 'Su';
const myName = 'Akshay';
const herPhoto: Img = require('../../assets/images/memories/herPhoto.png');

export const birthdayConfig = {
  herName,
  /** used in greetings like "Welcome to Your Little World, Princess ❤️" */
  herTitle: 'Su❤️',
  herDisplayName: 'Meri Pyari Su❤️',
  myName,
  herPhoto,
  birthday: { day: 23, month: 12, label: '23 December' },

  // 🎵 Background music (local file, works offline)
  music: { enabled: true, volume: 0.45, file: require('../../assets/audio/music-apnabanale.mp3') as number },

  // ───────────────────────────── 2. DASHBOARD ─────────────────────────────
  dashboard: {
    title: 'Welcome to Our Little World, Su❤️',
    subtitle: 'Today, the world revolves around you. Explore, play, laugh and discover all the little surprises I created for you.',
    birthdayToday: "It's YOUR day today! 🎂 Happy Birthday, meri jaan!",
    countdown: (days: number) => (days === 0 ? 'Aaj aapka birthday hai meri Jaan 🎉' : `Kal Apka birthday he Su🎀`),
    afterBirthday: 'Birthday khatam? Kabhi nahi. Meri Ye banai duniya hamesha aapni hai 💞',
  },

  // XP levels (shown on the dashboard)
  levels: [
    { xp: 0, title: 'Pehli Nazar 🌸' },
    { xp: 150, title: 'Meetha Sa Pyaar 🍰' },
    { xp: 400, title: 'Dil Ki Baatein 💌' },
    { xp: 750, title: 'Heart Collector 💞' },
    { xp: 1200, title: 'Deewanapan 💘' },
    { xp: 1700, title: 'Birthday Queen 👑' },
    { xp: 2300, title: 'Forever Yours ♾️' },
    { xp: 2900, title: 'Legend of Love 🏆' },
  ],

  // One surprise per day (rotates daily, forever). Claiming it gives a few Love Coins.
  dailyBonusCoins: 5,
  birthdayDailySurprise: 'Aaj ka surprise: poora din aapka hai. Jo bolo, wahi hoga. (Within budget 😜) Happy Birthday! 🎂',
  dailySurprises: [
    'Aaj ka rule: har 1 ghante mein ek baar smile karna compulsory hai. Main check karunga 😌',
    'Daily reminder: aap meri favourite notification ho 📱❤️',
    'Aaj aap jitni cute lag rahi ho, utna to filter bhi nahi kar sakta 📸',
    'Fun fact: duniya mein 8 billion log hain, par mera dil sirf ek address jaanta hai — aapka 🏡',
    "Aaj ka mission: pani piyo, khaana khao, aur mujhe yaad karo. Order important hai? Nahi. Last wala important hai 😜",
    'Aapke liye ek virtual chai ☕ — extra pyaar, kam cheeni.',
    'Agar aaj thak gayi ho, to yaad rakhna: ek banda hai jo aapke liye taali bajane ko hamesha ready hai 👏',
    'Aaj ka weather report: 100% chance of me missing you 🌦️',
    'Mujhe aaj aapko ek baat batani thi... I love you. Bas itna hi 🙈',
    'Aaj ka compliment: aapki awaaz meri playlist ka best gaana hai 🎶',
    'Aaj koi bhi aapko pareshan kare to mujhe batana. Main use... bahut gusse se dekhunga 😤',
    "Aaj ka secret: main aapki photos baar baar dekhta hoon. Haan, abhi bhi 🙈",
    'Aaj ki date special hai, kyunki aap usme ho ✨',
    'Virtual hug delivered 🤗 Return policy: sirf double hug ke saath.',
  ],

  // ───────────────────────────── 3. MISSION 23 ─────────────────────────────
  missionCategories: {
    fun: { title: 'Fun Missions', emoji: '🎈', color: '#F48FB1' },
    love: { title: 'Love Missions', emoji: '💗', color: '#C2185B' },
    memory: { title: 'Memory Missions', emoji: '📸', color: '#9575CD' },
    future: { title: 'Future Missions', emoji: '🌠', color: '#B76E79' },
  },
  missions: [
    // Category A – Fun
    { id: 1, category: 'fun', emoji: '💗', title: 'Catch 15 Floating Hearts', description: 'Mere dil udd rahe hain. 30 seconds mein 15 pakdo!', xp: 50, coins: 10, activity: { kind: 'game', game: 'catch-hearts' }, surprise: { type: 'note', title: 'Heart caught!', text: 'Aapne 15 dil pakad liye… par asli wala to pehle din se aapke paas hai ❤️' } },
    { id: 2, category: 'fun', emoji: '🧩', title: 'Emoji Love Puzzle', description: 'Emojis mein chhupi hamari kahaniyan decode karo.', xp: 50, coins: 10, activity: { kind: 'game', game: 'emoji-decoder' }, surprise: { type: 'note', title: 'Decoder Queen 👑', text: 'Aap emojis bhi padh leti ho aur mera mood bhi. Superpower confirmed 🦸‍♀️' } },
    { id: 3, category: 'fun', emoji: '⚖️', title: 'The Relationship Court', description: 'Order! Order! Aaj faisla hoga — kaun zyada dramatic hai?', xp: 50, coins: 10, activity: { kind: 'game', game: 'relationship-court' }, surprise: { type: 'note', title: 'Court adjourned', text: "Faisla jo bhi ho, sentence fixed hai: lifetime imprisonment in my heart ⚖️❤️" } },
    { id: 4, category: 'fun', emoji: '🤔', title: 'This or That', description: 'Do options, ek dil. Dekhte hain hum kitne same hain.', xp: 50, coins: 10, activity: { kind: 'game', game: 'this-or-that' }, surprise: { type: 'note', title: 'Perfect match', text: 'Coffee ho ya chai, pahad ho ya beach — jab tak saath aap ho, mera answer "yes" hai ☕🏖️' } },
    { id: 5, category: 'fun', emoji: '🎁', title: 'The Birthday Riddle', description: 'Teen paheliyan. Dimaag lagao, surprise pao.', xp: 50, coins: 10, activity: { kind: 'riddle' }, surprise: { type: 'letter', id: 'riddle-letter' } },
    { id: 6, category: 'fun', emoji: '🙋‍♂️', title: 'Guess My Answer', description: 'Aap mujhe kitna jaanti ho? Mere answers guess karo.', xp: 50, coins: 10, activity: { kind: 'quiz', quiz: 'guessMyAnswer' }, surprise: { type: 'note', title: 'Mind reader', text: 'Aap mujhe mujhse behtar jaanti ho. Ye thoda scary bhi hai, aur bahut pyaara bhi 🙈' } },
    // Category B – Love
    { id: 7, category: 'love', emoji: '💞', title: 'The Relationship Quiz', description: 'Hamare rishte ka official exam. No cheating!', xp: 75, coins: 15, activity: { kind: 'quiz', quiz: 'relationshipQuiz' }, surprise: { type: 'letter', id: 'quiz-letter' } },
    { id: 8, category: 'love', emoji: '🔎', title: 'Find 5 Hidden Hearts', description: 'Is kamre mein maine 5 dil chhupaye hain. Dhoondo!', xp: 75, coins: 15, activity: { kind: 'hiddenHearts' }, surprise: { type: 'note', title: 'Detective Su 🕵️‍♀️', text: 'Aapne saare dil dhoondh liye. Waise mera dil dhoondhne ki zaroorat nahi — wo hamesha aapke paas hi milega.' } },
    { id: 9, category: 'love', emoji: '💌', title: 'The Secret Love Letter', description: 'Ek sealed letter. Seal todne ke liye dil se hold karo.', xp: 75, coins: 15, activity: { kind: 'sealedLetter', letterId: 'sealed-letter' }, surprise: { type: 'letter', id: 'sealed-letter' } },
    { id: 10, category: 'love', emoji: '🃏', title: 'The Memory Puzzle', description: 'Cards ke jode milao aur ek yaad unlock karo.', xp: 75, coins: 15, activity: { kind: 'game', game: 'memory-puzzle' }, surprise: { type: 'photo', id: 'puzzle-photo' } },
    { id: 11, category: 'love', emoji: '🫙', title: '5 Reasons Why I Love You', description: 'Love jar se 5 reasons nikaalo.', xp: 75, coins: 15, activity: { kind: 'reasons', count: 5 }, surprise: { type: 'note', title: 'Sirf 5?', text: 'Ye to bas 5 the. Jar mein 100 hain. Aur mere dil mein? Counting band ho gayi thi 2nd date pe hi ♾️' } },
    { id: 12, category: 'love', emoji: '🔐', title: 'Unlock the Secret Heart', description: 'Clues solve karo, 4-digit code dhoondo, dil kholo.', xp: 75, coins: 15, activity: { kind: 'secretHeart' }, surprise: { type: 'letter', id: 'secret-heart-letter' } },
    // Category C – Memory
    { id: 13, category: 'memory', emoji: '🏛️', title: 'Visit Our Love Museum', description: 'Museum ke paanchon rooms ghoom ke aao.', xp: 75, coins: 15, activity: { kind: 'museum' }, surprise: { type: 'note', title: 'Museum curator', text: 'Is museum ki sabse keemti cheez koi photo nahi hai — wo aap ho. Entry free, exit not allowed 🏛️❤️' } },
    { id: 14, category: 'memory', emoji: '🛤️', title: 'Our Relationship Timeline', description: 'Shuru se ab tak — har padaav kholo.', xp: 75, coins: 15, activity: { kind: 'timeline' }, surprise: { type: 'note', title: 'To be continued…', text: 'Timeline yahin khatam nahi hoti. Agla chapter hum saath likhenge ✍️' } },
    { id: 15, category: 'memory', emoji: '🌟', title: 'Guess My Favourite Memory', description: 'In yaadon mein se meri sabse favourite kaunsi hai?', xp: 75, coins: 15, activity: { kind: 'favouriteMemory' }, surprise: { type: 'note', title: 'Meri favourite', text: 'Sach kahun to meri favourite memory abhi bani nahi — wo hamesha "next" wali hoti hai, aapke saath 💫' } },
    { id: 16, category: 'memory', emoji: '🖼️', title: 'Discover a Hidden Photo', description: 'Scratch karo aur chhupi hui photo dekho.', xp: 75, coins: 15, activity: { kind: 'hiddenPhoto', photoId: 'hidden-photo' }, surprise: { type: 'photo', id: 'hidden-photo' } },
    { id: 17, category: 'memory', emoji: '📖', title: 'Our Story Quiz', description: 'Hamari kahani ke baare mein kitna yaad hai?', xp: 75, coins: 15, activity: { kind: 'quiz', quiz: 'ourStoryQuiz' }, surprise: { type: 'letter', id: 'story-letter' } },
    // Category D – Future
    { id: 18, category: 'future', emoji: '🥂', title: 'Build Our Dream Date', description: 'Jagah, khana, mood — apni perfect date design karo.', xp: 100, coins: 20, activity: { kind: 'dreamDate' }, surprise: { type: 'note', title: 'Booked ✅', text: 'Ye date sirf screen pe nahi rahegi. Screenshot le lo — main promise karta hoon, ye hum sach mein karenge 🥂' } },
    { id: 19, category: 'future', emoji: '📝', title: 'Our Future Bucket List', description: 'Apna ek sapna add karo aur top 3 chuno.', xp: 100, coins: 20, activity: { kind: 'bucketPick' }, surprise: { type: 'note', title: 'Signed & sealed', text: 'Bucket list ready. Ab bas ek ek karke tick karna hai — saath saath ✔️' } },
    { id: 20, category: 'future', emoji: '🗺️', title: 'Choose Our Next Adventure', description: 'Wheel ghumao. Kismat batayegi hum agla kahan jaayenge.', xp: 100, coins: 20, activity: { kind: 'adventureWheel' }, surprise: { type: 'note', title: 'Bags pack karo', text: 'Wheel ne bol diya, ab mana nahi kar sakte. Adventure loading… 🧳' } },
    { id: 21, category: 'future', emoji: '🔮', title: 'Future Dreams Quiz', description: 'Hamara future kaisa dikhta hai? Aapke hisaab se.', xp: 100, coins: 20, activity: { kind: 'quiz', quiz: 'futureDreamsQuiz' }, surprise: { type: 'letter', id: 'future-letter' } },
    { id: 22, category: 'future', emoji: '🎫', title: 'Unlock the Golden Ticket', description: 'Sone ka card scratch karo. Kuch bada chhupa hai.', xp: 150, coins: 40, activity: { kind: 'goldenScratch' }, surprise: { type: 'note', title: 'The golden key 🗝️', text: 'Aapko Golden Key mil gayi! Gift Shop mein Golden Ticket aapka intezaar kar raha hai — ek asli surprise, sirf aapke liye 🎫' } },
    { id: 23, category: 'future', emoji: '🎂', title: 'The Final Birthday Mission', description: '30 candles jalao, wish maango, aur aakhri surprise kholo.', xp: 300, coins: 50, activity: { kind: 'finale' }, surprise: { type: 'note', title: 'Mission 23 complete', text: '23 surprises, ek love story. Aur ye story abhi bas shuru hui hai ❤️' } },
  ] as Mission[],

  // Unlockable letters (from missions, the secret code and the gift shop)
  secretLetters: {
    'riddle-letter': { title: 'For my favourite puzzle 🧩', body: "Aap paheliyan solve kar leti ho, par aap khud ek pyaari si paheli ho jise main zindagi bhar solve karna chahta hoon. Har din kuch naya pata chalta hai, aur har din aur pyaar ho jata hai." },
    'quiz-letter': { title: '100/100 in my heart 💯', body: 'Quiz ka score jo bhi aaya ho, mere dil ke exam mein aap hamesha topper ho. Aur haan, re-exam nahi hoga — result permanent hai.' },
    'sealed-letter': { title: 'Sealed with love 💌', body: `Meri jaan,\n\nKabhi kabhi lagta hai ki maine aapko dhoondha nahi, aap to kismat ne bheji ho. Aapke saath har normal din bhi special ho jata hai — chai bhi, baatein bhi, chup rehna bhi.\n\nThank you for choosing me, every single day.\n\nHamesha aapka,\n${myName} (Buggu❤️)` },
    'secret-heart-letter': { title: 'Unlocked: my heart 🔓', body: 'Aapne code crack kar liya. Waise is dil ka password hamesha se ek hi tha — aapka naam. Baaki sab to bas formality thi 😌❤️' },
    'story-letter': { title: 'Our story so far 📖', body: 'Agar hamari kahani ek kitaab hoti, to main har page dog-ear kar deta. Kuch funny chapters, kuch filmy, kuch bahut simple — par mera favourite chapter hamesha "aaj" wala hota hai.' },
    'future-letter': { title: 'Dear future us 🌠', body: 'Future mein kya hoga, pata nahi. Par itna pata hai ki usme hum honge, bahut saari Maggi hogi, thodi ladaai hogi, aur usse zyada sorry-wale hugs honge. Deal?' },
    'shop-letter': { title: 'A letter you bought with love 💸💌', body: 'Aapne 20 Love Coins diye is letter ke liye. Ab suno: main aapko 20 crore baar bhi choose karunga, har baar. Itna sasta deal kahin nahi milega 😜' },
    'code-letter': { title: 'The vault letter 🗝️', body: 'Aapne vault khol diya! Andar ek hi cheez thi: ek promise. Ki main aapko kabhi bhi ye mehsoos nahi hone dunga ki aap akeli ho. Kabhi nahi.' },
  } as Record<string, SecretLetter>,

  // Unlockable photos (from missions and the gift shop)
  secretPhotos: {
    'puzzle-photo': { photo: herPhoto, emoji: '🃏', caption: 'Puzzle complete!', note: 'Saare pieces mil gaye — bilkul waise jaise aapke aane ke baad meri zindagi ke saare pieces mil gaye.' },
    'hidden-photo': { photo: require('../../assets/images/memories/first-date.jpeg'), emoji: '🖼️', caption: 'The hidden one', note: 'Ye photo maine sabse chhupa ke rakhi thi. Ab ye aapki hai.' },
    'memory-box': { photo: require('../../assets/images/memories/temple/11.png'), emoji: '📦', caption: 'From the memory box', note: 'Memory box se nikli ek yaad — jo main kabhi bhoolna nahi chahta.' },
  } as Record<string, SecretPhoto>,

  // ─────────────────────────────── 4. QUIZZES ───────────────────────────────
  quizzes: {
    guessMyAnswer: {
      title: 'Guess My Answer 🙋‍♂️', intro: 'Main kya bolunga? Guess karo!',
      questions: [
        { q: 'Mera favourite khana?', options: ['Paw Bhaji', 'Pizza', 'Dal Bati', 'Idali'], answer: 2, reveal: 'Dal Bati is love. (Aapke baad 😜)' },
        { q: 'Main sabse zyada kya karta hoon?', options: ['Code', 'Sona', 'Aapko yaad', 'Sab kuch'], answer: 3 },
        { q: 'Mera dream destination?', options: ['Goa', 'Manali', 'Paris', 'Kahin bhi, aapke saath'], answer: 3 },
        { q: 'Main kis cheez se darta hoon?', options: ['Cockroach', 'Aapka gussa', 'Exams', 'Bills'], answer: 1, reveal: 'Sach mein. Cockroach se bhi zyada 😅' },
        { q: 'Aapko sabse pehle maine kya bola tha?', options: ['Hi', 'Hello', 'Kaise ho', 'Yaad nahi 😅'], answer: 0 },
      ],
      results: [
        { min: 0, text: 'Hmm… thodi aur homework karni padegi 😜 Par phir bhi aap meri favourite ho!' },
        { min: 3, text: 'Wah! Aap mujhe kaafi achhe se jaanti ho 😍' },
        { min: 5, text: 'Perfect score! Aap to meri mind reader ho 🧠❤️' },
      ],
    },
    relationshipQuiz: {
      title: 'The Relationship Quiz 💞', intro: 'Official exam. Pen-paper ki zaroorat nahi, bas dil chahiye.',
      questions: [
        { q: 'Hum dono mein se pehle "I miss you" kaun bolta hai?', options: ['Aap', 'Main', 'Dono saath', 'Koi nahi, bas feel karte hain'], answer: 1, reveal: 'Main. Hamesha. No shame 😌' },
        { q: 'Ladaai ke baad pehle kaun maanta hai?', options: ['Main', 'Aap', 'Maggi', 'Time'], answer: 0 },
        { q: 'Mera favourite time of the day?', options: ['Subah', 'Ground ki walk', 'Raat ki call', 'Weekend'], answer: 1 },
        { q: 'Main aapko kis naam se sabse zyada bulata hoon?', options: ['Su', 'Princess', 'Meri jaan', 'Sab'], answer: 0 },
        { q: 'Hamari best date idea?', options: ['Fancy dinner', 'Long drive', 'Long Drive + Momos + Cofee', 'Movie'], answer: 2 },
        { q: 'Main aapki kaunsi cheez sabse zyada pasand karta hoon?', options: ['Smile', 'Aankhein', 'Baatein', 'Ye choose karna impossible hai'], answer: 3, reveal: 'Galat question tha. Sab kuch 😍' },
      ],
      results: [
        { min: 0, text: 'Exam fail, par pyaar mein distinction 💯' },
        { min: 3, text: 'Achha score! Rishta strong, memory thodi weak 😜' },
        { min: 5, text: 'Love Quiz Champion! 🏆 Aap hamare rishte ki topper ho.' },
      ],
    },
    ourStoryQuiz: {
      title: 'Our Story Quiz 📖', intro: 'Hamari kahani, aapki yaadein.',
      questions: [
        { q: 'Hamari pehli date kahan thi?', options: ['Cafe', 'Park', 'Temple', 'Restaurant'], answer: 2, reveal: 'Humari kahani Bhagwan ke aashirwad se shuru hui 🙏' },
        { q: 'Pehli long drive pe kaunsi khaas cheez saath thi?', options: ['Rose', 'Teddy', 'Cake', 'Balloon'], answer: 0, reveal: 'Ek rose, lamba raasta, aur aap 🌹' },
        { q: 'Mirror selfie mein humara pose kya tha?', options: ['High five', 'Back hug', 'Peace sign', 'Salute'], answer: 1, reveal: 'Meri favourite jagah, aapke paas 🤗' },
        { q: 'Car wali pictures kis date ki yaad hain?', options: ['Mela date', 'Dosa date', 'Sunflower date', 'Maggi date'], answer: 2, reveal: 'aur dher saari pictures bhi 📸' },
        { q: 'Humare saare major days kahan se jude hain?', options: ['Mall', 'Movie hall', 'Restaurant', 'Mandir'], answer: 3, reveal: 'Har khaas din, Bhagwan ke saath 🛕' },
        { q: 'Humari lambi baatein walk pe kiske neeche hoti hain?', options: ['Chaand', 'Chhata', 'Ped', 'Flyover'], answer: 0, reveal: 'Chaand bhi humari baatein sunta hai 🌙' },
        { q: 'Inmein se humara gift moment kaunsa hai?', options: ['Watch', 'Custom name hanky', 'Perfume', 'Sunglasses'], answer: 1, reveal: 'Chhota sa hanky, bahut saara pyaar 🧣' },
        { q: 'Princess Day pe kya khaas tha?', options: ['Sash', 'Teddy', 'Crown', 'Chocolate box'], answer: 2, reveal: 'Meri princess, hamesha 👑' },
        { q: 'Humara jaadu wala gift kaunsa hai?', options: ['Magic mug', 'Wand', 'Snow globe', 'Harry Potter muffler'], answer: 3, reveal: 'Thodi garmahat, thoda magic ⚡' },
        { q: 'Coffee ke saath humari date mein kya tha?', options: ['Momos', 'Pizza', 'Samosa', 'Pasta'], answer: 0, reveal: 'Ajeeb combo, perfect jodi ☕🥟' },
        { q: 'Long drive pe humne kaunsi meethi cheez enjoy ki?', options: ['Jalebi', 'Brownie', 'Rasgulla', 'Ice cream'], answer: 1, reveal: 'Brownie meethi, saath usse bhi meetha 🍫' },
        { q: 'Inmein se kaunsi date humari list mein hai?', options: ['Pizza date', 'Beach date', 'Mela date', 'Movie date'], answer: 2, reveal: 'Jhoole, roshni, aur aapka haath 🎡' },
      ],
      results: [
        { min: 0, text: 'Koi baat nahi — chalo museum ghoom ke aate hain, sab yaad aa jayega 🏛️' },
        { min: 3, text: 'Achhi memory hai! Hamari kahani safe haathon mein hai 📖' },
        { min: 5, text: 'Wow! Aap hamari kahani ki official historian ho 📜❤️' },
      ],
    },
    futureDreamsQuiz: {
      title: 'Future Dreams Quiz 🔮', intro: 'Hamara future — aapki nazar se.',
      questions: [
        { q: 'Hamara future ghar kaisa hoga?', options: ['Pahadon mein', 'Beach ke paas', 'Sheher mein', 'Jahan aap ho'], answer: 3 },
        { q: 'Sunday ka plan kya hoga?', options: ['Late tak sona', 'Long drive', 'Ghar pe cooking', 'Teeno, same day'], answer: 3 },
        { q: 'Ghar mein boss kaun hoga?', options: ['Su', 'Buggu', 'Apki Ladak Mammy', 'Main (joke tha)'], answer: 0, reveal: 'Koi doubt hi nahi tha 👑' },
        { q: 'Hamari pehli trip saath mein?', options: ['Goa', 'Manali', 'Udaipur', 'Surprise destination'], answer: 3 },
        { q: '50 saal baad hum kya kar rahe honge?', options: ['Ladaai', 'Chai pe gossip', 'Ek dusre ko chidhana', 'Sab, haath pakad ke'], answer: 3 },
      ],
      results: [
        { min: 0, text: 'Future thoda blurry hai, par ek cheez clear hai — hum saath hain 🔮' },
        { min: 3, text: 'Same dreams, same direction. Future bright hai ✨' },
        { min: 5, text: 'Aap meri soch padh leti ho. Future = sorted 💍' },
      ],
    },
  } as Record<QuizId, Quiz>,

  // Mission 5 riddles (answers are matched case-insensitively; add as many spellings as you like)
  riddles: [
    { q: 'Main roz subah aata hoon, aapko jagata hoon, par alarm nahi hoon. Main kaun?', answers: ['buggu', 'pati', 'good morning', 'good morning message', 'akshay', 'message', 'gm'], hint: 'Ek message jo main roz bhejta hoon ☀️' },
    { q: 'Jitna bhi kha lo, mann nahi bharta. Kya hoon main?', answers: ['pizza', 'dosa', 'Dal Bati'], hint: 'Hamari favourite date food 🍛' },
    { q: 'Saal mein ek baar aata hoon, par is baar main sabse special hoon, kyunki main 23 December ko aaya hoon. Main kaun?', answers: ['birthday', 'your birthday', 'aapka birthday', 'bday', 'janamdin'], hint: 'Aaj ka din 🎂' },
  ],

  // Mission 8: hidden hearts room. Hearts hide under these objects (indexes into `objects`).
  hiddenHearts: {
    objects: ['🛋️', '🪴', '📚', '🧸', '🕯️', '🖼️', '☕', '🎁', '👟', '🎧', '🌸', '📦', '🧺', '🪞', '🎀', '💡'],
    heartsUnder: [1, 3, 7, 10, 14],
    misses: ['Yahan nahi 🙈', 'Thoda aur dhoondo!', 'Garam… nahi, thanda 🥶', 'Bas ek dust bunny mila 🐰', 'Close! (Nahi)'],
  },

  // Mission 12: the secret heart code (clues give each digit)
  secretHeart: {
    title: 'The Secret Heart 💗',
    clues: [
      'Digit 1-2: Aapke birthday ki date DD 🎂',
      'Digit 2-3: Mere birthday ki date DD 🎈',
      'Digit 4-5: Mahina — December ka digit 📅',
    ],
    code: '232512',
  },

  // Mission 15: which memory is my favourite?
  favouriteMemory: {
    question: 'In yaadon mein se meri sabse favourite kaunsi hai?',
    options: [
      { emoji: '💞', title: 'Pehli date ki long drive' },
      { emoji: '❄️', title: 'Ground ki wo lambi walk, wo chand ki rat' },
      { emoji: '📞', title: 'Subh 4 baje tak ki call' },
      { emoji: '🍜', title: 'Thandi mein Maggi' },
    ],
    answer: 1,
    wrong: ['Close! Par usse bhi favourite ek hai 😌', 'Wo bhi pyaari hai… par nahi 🙈', 'Hmm, try again, detective!'],
    reveal: 'Raat 4 baje tak ki wo call — jab hum bina kisi topic ke ghanton baat karte rahe aur phir bhi baatein khatam nahi hui 📞❤️',
  },

  // Mission 18: dream date builder
  dreamDate: [
    { step: 'Kahan?', options: ['🏔️ Pahadon mein', '🏖️ Beach pe', '🌃 Rooftop cafe', '🏡 Ghar pe, cozy'] },
    { step: 'Kab?', options: ['🌅 Sunrise', '☀️ Lazy afternoon', '🌇 Sunset', '🌙 Taaron ke neeche'] },
    { step: 'Kya khayenge?', options: ['🍛 Dosa (obviously)', '🍕 Pizza', '🍛 Biryani', '🍰 Sirf dessert'] },
    { step: 'Kya karenge?', options: ['🎶 Purane gaane', '🎬 Movie marathon', '📸 Photoshoot', '🗣️ Bas baatein'] },
    { step: 'Mood?', options: ['💃 Filmy', '😌 Peaceful', '😂 Pagalpan', '💞 Full romantic'] },
  ],

  // Mission 20: adventure wheel
  adventures: ['🏔️ Manali', '🏔️ Ladakh', '🏰 Udaipur', '🌊 Pondicherry', '🌄 Rishikesh', '🚗 Random road trip', '🍜 Food crawl', '🎡 Surprise city'],

  // ─────────────────────────────── 5. LOVE ARCADE ───────────────────────────────
  arcadeReward: { xp: 25, coins: 10 }, // given only for the FIRST win of each game
  arcade: {
    loveWheelWhatsApp: {
      phoneNumber: '+919753602676', // WhatsApp number in international format, without + or spaces.
      message: (challenge: string) => `My Love Wheel challenge is: ${challenge}\n\nI’m going to do it! 💕`,
    },
    catchHearts: { target: 15, seconds: 30, win: 'Aapne 15 dil pakad liye… aur mera dil to pehle hi aapke paas hai ❤️', lose: 'Arre! Dil phisal gaye. Ek aur try? 💪' },
    emojiDecoder: [
      { emoji: '☕👫💬⏰', options: ['Coffee date jo kabhi khatam nahi hui', 'Office meeting', 'Breakfast'], answer: 0, right: 'Bilkul! Coffee thandi, baatein garam ☕', wrong: 'Nahi re! Ye hamari never-ending coffee date hai 😅' },
      { emoji: '📱🌙😴❌', options: ['Phone kharab', 'Raat bhar baatein, neend zero', 'Movie night'], answer: 1, right: 'Haan! Sleep is overrated 🌙', wrong: 'Hamari 2 AM calls bhool gayi? 😤' },
      { emoji: '🍜🌧️🥰', options: ['Pahado mein Garam Maggi', 'Restaurant', 'Cooking class'], answer: 0, right: 'Pahad + Maggi + aap = perfect 🍜', wrong: 'Ye to hamara signature combo hai! 🌧️' },
      { emoji: '😤➡️🍫➡️😊', options: ['Diet plan', 'Gussa → chocolate → smile', 'Shopping'], answer: 1, right: 'Mera secret weapon exposed 🍫', wrong: 'Ye mera gussa-mitao formula hai 😜' },
      { emoji: '🚗🎶🛣️💑', options: ['Traffic jam', 'Long drive with gaane', 'Driving test'], answer: 1, right: 'Window down, volume up 🎶', wrong: 'Long drive, madam! Aapki favourite 🚗' },
      { emoji: '👗⏳⏳⏳😅', options: ['Shopping sale', 'Aapka ready hona', 'Fashion show'], answer: 1, right: 'Haha, aapne khud maan liya 😂', wrong: 'Sach se mat bhaago 😂 Ye aap ready ho rahi ho' },
      { emoji: '🎂🕯️2️⃣3️⃣🎉', options: ['Aapka birthday!', 'New year', 'Diwali'], answer: 0, right: 'Happy Birthday, jaan! 🎂', wrong: 'Aaj ka din bhool gayi? 🎂' },
      { emoji: '🤳🙈📸🔁', options: ['Selfie jab tak perfect na aaye', 'Camera kharab', 'Passport photo'], answer: 0, right: '47 takes later… perfect 📸', wrong: 'Ek selfie, 50 attempts 😂' },
      { emoji: '🍕➗2️⃣😋', options: ['Maths class', 'Pizza share karna', 'Diet'], answer: 1, right: 'Aur aakhri slice hamesha aapka 🍕', wrong: 'Pizza sharing — true love ka test 🍕' },
      { emoji: '👴👵🤝❤️♾️', options: ['Old movie', 'Hum, 50 saal baad', 'Grandparents'], answer: 1, right: 'Hamesha. Promise 🤝', wrong: 'Ye hum hain, future mein ♾️' },
    ],
    relationshipCourt: [
      { q: 'Kaun zyada dramatic hai?', verdict: { her: 'Court ne maana: drama queen 👑 (par cute wali)', him: 'Mujhe dramatic bolna bhi ek drama hai 🎭', both: 'Dono ek dusre se badhkar filmy 🎬' } },
      { q: 'Kise pehle bhookh lagti hai?', verdict: { her: '"Mujhe bhookh nahi" → 5 min baad → "Kuch khilao" 🍕', him: 'Mera pet ek bottomless pit hai 🍔', both: 'Isiliye ghar mein hamesha Maggi hoti hai 🍜' } },
      { q: 'Ready hone mein zyada time kaun lagata hai?', verdict: { her: '"5 minute" = 45 minute. Known fact ⏳', him: 'Main? Shocking twist! 😳', both: 'Hum dono late hi pahunchte hain 😂' } },
      { q: 'Cheezein bhoolne mein kaun aage hai?', verdict: { her: 'Phone haath mein, dhoondh rahi ho phone 📱', him: 'Main to aapke alawa sab bhool jaata hoon 🙈', both: 'Isiliye hum ek dusre ke reminder hain ⏰' } },
      { q: 'Sorry pehle kaun bolta hai?', verdict: { her: 'Aap? Kab? Court ko proof chahiye 📜', him: 'Haan, main. Aur mujhe koi shikayat nahi 🙇‍♂️', both: 'Saath mein sorry, saath mein Maggi 🤝' } },
      { q: 'Kaun zyada possessive hai?', verdict: { her: 'Mera phone aapki property hai, agreed 📱', him: 'Main thoda sa… bas thoda sa 🤏', both: 'Pyaar mein thoda haq to banta hai ❤️' } },
      { q: 'Movie mein kaun pehle sota hai?', verdict: { her: 'Interval se pehle hi 😴', him: 'Main to credits tak jaagta hoon… shayad 😅', both: 'Movie kabhi complete hi nahi hoti 🎬' } },
      { q: 'Kaun zyada cute hai?', verdict: { her: 'Sahi jawab. Court satisfied 🥰', him: 'Objection overruled. Aap hi ho 😤', both: 'Court ka final faisla: aap. Hamesha aap 👸' } },
    ],
    courtResult: {
      herWins: 'Final Verdict: Su is guilty of being too cute, too dramatic, and too loved. Sentence: lifetime of hugs 🤗',
      himWins: 'Final Verdict: Akshay is guilty on most counts. Sentence: Su ki har baat maanni padegi. Forever 😌',
      tie: 'Final Verdict: Dono barabar ke pagal. Perfect match. Case closed ⚖️❤️',
    },
    memoryPuzzle: {
      pairs: ['☕', '🍜', '🌅', '🎶', '🤳', '💍'],
      unlockedMemory: { title: 'Unlocked memory: Hamari Hot Choaclate Date ☕', text: 'Wo din jab coffee thandi ho gayi, par baatein khatam hi nahi hui. Usi din mujhe pata chal gaya tha ki aap "the one" ho ❤️', photo: herPhoto },
    },
    scratchCards: [
      { emoji: '🌸', reveal: 'Aapki smile meri duniya ka sabse sundar view hai.' },
      { emoji: '🎟️', reveal: 'Coupon: Ek free head massage. Valid forever 💆‍♀️' },
      { emoji: '💌', reveal: 'Aap meri zindagi ki sabse achhi khabar ho.' },
      { emoji: '🍫', reveal: 'Coupon: Unlimited chocolates on demand 🍫' },
      { emoji: '👑', reveal: 'Aap sirf meri princess nahi, mera poora kingdom ho.' },
      { emoji: '🎁', reveal: 'Surprise: Agli date ka plan aap banaogi, bill main bharunga 💸' },
    ],
    loveWheel: [
      '🤳 Ek cute selfie bhejo',
      '🎤 Mera favourite gaana gungunao',
      '💬 Mujhe 3 compliments do',
      '😂 Apna sabse funny face banao',
      '📞 Mujhe abhi call karo',
      '💃 10 second dance!',
      '✍️ Mere liye ek line ki poem likho',
      '🤗 Next milne pe 10-second hug',
    ],
    secretCode: {
      title: 'The Love Vault 🗝️',
      clues: [
        'Digit 1: Hum dono milke kitne log hain? 👫',
        'Digit 2: Ek hafte mein kitne din main aapko miss karta hoon? 📅',
        'Digit 3: Kitne dil hain mere paas? (Hint: wo bhi aapka hai) 💗',
        'Digit 4: "I Love You" mein kitne words hain? 💬',
      ],
      code: '2713',
      reward: { type: 'letter', id: 'code-letter' } as const,
    },
    thisOrThat: [
      { a: '☕ Coffee', b: '🫖 Chai', mine: 'b' },
      { a: '🏔️ Mountains', b: '🏖️ Beach', mine: 'a' },
      { a: '🍕 Pizza', b: '🍜 Dosa', mine: 'b' },
      { a: '🎬 Movie', b: '🚗 Long Drive', mine: 'b' },
      { a: '🌅 Sunrise', b: '🌇 Sunset', mine: 'b' },
      { a: '📞 Call', b: '💬 Chat', mine: 'a' },
      { a: '🌧️ Barish', b: '❄️ Sardi', mine: 'b' },
      { a: '🐶 Dog', b: '🐱 Cat', mine: 'a' },
    ] as { a: string; b: string; mine: 'a' | 'b' }[],
    thisOrThatResults: [
      { min: 0, text: 'Opposites attract! Isiliye to hum perfect hain 🧲❤️' },
      { min: 4, text: 'Aadhe same, aadhe alag — balance perfect hai ⚖️💕' },
      { min: 6, text: 'Soulmates confirmed! Hum ek hi dimaag share karte hain 🧠💞' },
    ],
  },

  // ───────────────────────────── 6. LOVE MUSEUM ─────────────────────────────
  museum: [
    {
      id: 'first-moments', emoji: '🌸', title: 'Our First Moments', tagline: 'Jahan sab shuru hua', colors: ['#FBD3E0', '#F7C6D4'],
      exhibits: [
        { photo: require('../../assets/images/memories/firstMoments/29.png'), emoji: '🛕', title: 'Hamari pehli Temple Date', date: 'Jahan sab shuru hua', description: 'Bhagwan ke darshan, aur saath mein aap.', note: 'Us din mandir mein maine bas yahi maanga, ki aap hamesha saath raho 🙏❤️' },
        { photo: require('../../assets/images/memories/ankhome/2.png'), emoji: '🌹', title: 'Pehli Long Drive', date: 'First car date', description: 'Ek rose, lamba raasta, aur dher saare pyaare moments.', note: 'Raasta khatam ho gaya, par dil chahta tha drive chalti rahe 🚗' },
        { photo: require('../../assets/images/memories/firstMoments/31.png'), emoji: '🤳', title: 'Mirror selfie wala hug', date: 'Picture perfect', description: 'Mirror ke saamne hum dono, aur ek pyaara sa back hug.', note: 'Meri favourite jagah: aapko peeche se hug karte hue 🤗' },
        { photo: require('../../assets/images/memories/firstMoments/28.png'), emoji: '🤝', title: 'Haathon mein haath', date: 'Ek khaas ehsaas', description: 'Aapka haath mere haath mein, aur dil ko poora sukoon.', note: 'Ye haath maine chhodne ke liye nahi, umar bhar thaamne ke liye pakda hai ❤️' },
      ],
    },
    {
      id: 'funniest', emoji: '🍽️', title: 'Our Foodie Dates', tagline: 'Pet bhi khush, dil bhi', colors: ['#FFE0B2', '#F8BBD0'],
      exhibits: [
        { photo: require('../../assets/images/memories/foodies/21.png'), emoji: '🍜', title: 'Maggi date', date: 'Simple si khushi', description: 'Do minute ki Maggi, ghanton ki yaadein.', note: 'Aapke saath Maggi bhi fine dining lagti hai 💕' },
        { photo: require('../../assets/images/memories/foodies/26.png'), emoji: '🥞', title: 'Dosa date', date: 'Crispy wali yaad', description: 'Ek dosa, thoda sambhar, aur bahut saari baatein.', note: 'Dosa crispy tha, par aapki smile usse bhi zyada tasty 😋' },
        { photo: require('../../assets/images/memories/foodies/22.png'), emoji: '🥟', title: 'Coffee Momos date', date: 'Ajeeb par perfect combo', description: 'Garam coffee, garam momos, aur aapka saath.', note: 'Coffee aur momos ki jodi ajeeb sahi, humari jodi to perfect hai ☕' },
        { photo: require('../../assets/images/memories/foodies/23.png'), emoji: '🍫', title: 'Long Drive aur Brownie', date: 'Meethi si drive', description: 'Khula raasta, ek brownie, aur dher saari masti.', note: 'Brownie meethi thi, par aapke saath wala safar usse bhi meetha 🚗' },
        { photo: require('../../assets/images/memories/foodies/24.png'), emoji: '🎡', title: 'Mela date', date: 'Rang birangi shaam', description: 'Roshni, jhoole, shor, aur aapka haath mere haath mein.', note: 'Poore mele mein sabse sundar nazara aap thi ✨' },
        { photo: require('../../assets/images/memories/foodies/25.png'), emoji: '🍫', title: 'Hot Chocolate date', date: 'Garmahat wali shaam', description: 'Ek cup hot chocolate, aur dheemi dheemi baatein.', note: 'Thand bahaana thi, mujhe to bas aapke paas baithna tha 🤎' },
        { photo: require('../../assets/images/memories/foodies/27.png'), emoji: '🫖', title: 'Long Drive Chai date', date: 'Chai pe safar', description: 'Raaste ke kinare chai, aur baatein bemisaal.', note: 'Manzil ki jaldi kise thi, jab chai aur aap dono saath the 💖' },
      ],
    },
    {
      id: 'conversations', emoji: '🛕', title: 'Our Temple Dates', tagline: 'Har khaas din, Bhagwan ke saath', colors: ['#E4D6F7', '#D1C4E9'],
      exhibits: [
        { photo: require('../../assets/images/memories/temple/9.png'), emoji: '💑', title: 'Kismat se mile', date: 'Temple Date #3', description: 'Ek frame mein hum, aur dil mein shukriya.', note: 'Maine dua mein saathi maanga tha, Bhagwan ne aap de diya 💖' },
        { photo: require('../../assets/images/memories/temple/10.png'), emoji: '🤳', title: 'Hum dono, ek prathna', date: 'Temple Date #1', description: 'Ek simple si selfie, aur dil mein sukoon.', note: 'Bhagwan se bas itna maanga, ki ye saath kabhi na chhoote 🙏' },
        { photo: require('../../assets/images/memories/temple/11.png'), emoji: '🙏', title: 'Sawariya Ji darshan', date: 'Ek khaas din', description: 'Sawariya Seth ke darshan, haath jude aur dil jude.', note: 'Sawariya ji se bas ek hi arzi: humari jodi salaamat rahe 🌼' },
        { photo: require('../../assets/images/memories/temple/12.png'), emoji: '😊', title: 'Sukoon wali muskaan', date: 'Temple Date #2', description: 'Aap paas ho, to har pal pavitra lagta hai.', note: 'Aapki ye muskaan umar bhar aise hi bani rahe, yahi meri prarthana hai 🌸' },
        { photo: require('../../assets/images/memories/temple/13.png'), emoji: '🤝', title: 'Umar bhar ka saath', date: 'Temple Date #4', description: 'Aaj selfie mein saath, kal zindagi bhar saath.', note: 'Sukh ho ya dukh, aapka haath kabhi nahi chhodunga 🤲' },
      ],
    },
    {
      id: 'things-i-love', emoji: '👀', title: 'Aankhon Aankhon Mein', tagline: 'Jab nazrein baat karti hain', colors: ['#F8BBD0', '#F48FB1'],
      exhibits: [
        { photo: herPhoto, emoji: '😍', title: 'Wo pehli nazar wali pic', date: 'Eye contact #1', description: 'Aapne dekha, aur main dekhta hi reh gaya.', note: 'In aankhon mein kho jaana meri favourite aadat hai 💖' },
        { photo: require('../../assets/images/memories/ankhome/2.png'), emoji: '🥰', title: 'Bina bole sab kuch', date: 'Eye contact #2', description: 'Na koi shabd, na koi pose, bas hum.', note: 'Jo main keh nahi pata, wo aap aankhon se padh leti ho 💌' },
        { photo: require('../../assets/images/memories/ankhome/4.png'), emoji: '🫶', title: 'Nazrein hati hi nahi', date: 'Eye contact #3', description: 'Camera saamne tha, par dhyaan sirf aap par.', note: 'Aaj bhi aapko aise hi dekhta rehna chahta hoon, hamesha 👑' },
        { photo: require('../../assets/images/memories/ankhome/3.png'), emoji: '✨', title: 'Waqt tham sa gaya', date: 'Eye contact #4', description: 'Ek nazar mili, aur duniya ruk gayi.', note: 'Aapki aankhon mein dekhun to ghadi bhi chalna bhool jaati hai 🕰️' },
        { photo: require('../../assets/images/memories/ankhome/5.png'), emoji: '🌊', title: 'Gehri si aankhein', date: 'Eye contact #5', description: 'Doobne ka dar nahi, bas dekhte rehne ka mann.', note: 'Tairna aata bhi ho, to aapki aankhon mein doobna hi pasand karunga 💞' },
        { photo: require('../../assets/images/memories/ankhome/7.png'), emoji: '🤫', title: 'Khamoshi wali baatein', date: 'Eye contact #6', description: 'Lab chup the, aankhein sab keh rahi thi.', note: 'Humari sabse pyaari baatein wahi hain jo kabhi boli hi nahi gayi 💌' },
        { photo: require('../../assets/images/memories/ankhome/6.png'), emoji: '🏡', title: 'Meri poori duniya', date: 'Eye contact #7', description: 'Ek chehra, do aankhein, aur mera sukoon.', note: 'Log ghar dhoondhte hain, mujhe to aapki aankhon mein mil gaya ❤️' },
      ],
    },
    {
      id: 'moon-walks', emoji: '🌙', title: 'Chaand Ke Neeche', tagline: 'Lambi walk, lambi baatein', colors: ['#C5CAE9', '#D1C4E9'],
      exhibits: [
        { photo: require('../../assets/images/memories/moonwalk/14.png'), emoji: '🚶', title: 'Long walk under the moon', date: 'Ek chaandni raat', description: 'Dheere dheere kadam aur khatam na hone wali baatein.', note: 'Chaand saath chal raha tha, par meri nazar sirf aap par thi 🌕' },
        { photo: require('../../assets/images/memories/moonwalk/14.png'), emoji: '💬', title: 'Dil ki baatein', date: 'Raat ke musafir', description: 'Kuch purani yaadein, kuch aane wale sapne.', note: 'Aapse baat karte karte waqt ka pata hi nahi chalta 🕰️' },
        { photo: require('../../assets/images/memories/moonwalk/14.png'), emoji: '🤝', title: 'Haath mein haath', date: 'Har walk pe', description: 'Raasta koi bhi ho, saath aapka.', note: 'Bas ek aur round, ye bahana main hamesha dhoondhta rahunga 😌' },
      ],
    },
    {
      id: 'gifts', emoji: '🎁', title: 'Our Gift Moments', tagline: 'Chhote tohfe, badi khushiyan', colors: ['#FFCDD2', '#F8BBD0'],
      exhibits: [
        { photo: require('../../assets/images/memories/gifts/15.png'), emoji: '🧣', title: 'Naam wala hanky', date: 'Gift #1', description: 'Ek chhota sa hanky, jis par likha ek khaas naam.', note: 'Kapda chhota hai, par har dhaage mein pyaar bahut bada hai 🧵' },
        { photo: require('../../assets/images/memories/gifts/16.png'), emoji: '💌', title: 'Birthday card aur phool', date: 'Birthday special', description: 'Ek card, kuch phool, aur dher saari duayein.', note: 'Phool murjha bhi jayein, card ke ehsaas hamesha taaza rahenge 🌸' },
        { photo: require('../../assets/images/memories/gifts/17.png'), emoji: '⚡', title: 'Harry Potter muffler', date: 'Thodi si magic', description: 'Ek muffler, jismein garmahat bhi aur jaadu bhi.', note: 'Koi spell nahi aata mujhe, phir bhi humari kahani magical hai 🪄' },
        { photo: require('../../assets/images/memories/gifts/18.png'), emoji: '🧸', title: 'Children’s Day gift', date: '14 November', description: 'Andar ke bachche ke liye ek pyaara sa tohfa.', note: 'Aapka bachpana hamesha aise hi salaamat rahe, main sambhaal ke rakhunga 🍭' },
        { photo: require('../../assets/images/memories/gifts/19.png'), emoji: '👑', title: 'Princess ka crown', date: 'Princess Day', description: 'Meri princess ke liye ek pyaara sa crown.', note: 'Crown to bas ek din pehna, par mere dil pe raaj aap roz karti ho 💖' },
        { photo: require('../../assets/images/memories/gifts/20.png'), emoji: '🌹', title: 'Long drive wala phool', date: 'Raaste ki yaad', description: 'Khula raasta, saath aapka, aur haath mein ek phool.', note: 'Wo phool sirf ek bahana tha, asli baat to aapki muskaan dekhni thi 🚗' },
      ],
    },
    {
      id: 'future-dreams', emoji: '🌠', title: 'Our Future Dreams', tagline: 'Jo abhi aana baaki hai', colors: ['#D1C4E9', '#B39DDB'],
      exhibits: [
        { photo: null, emoji: '🛕', title: 'Aur bahut saari Temple Dates', date: 'Forever', description: 'Har khushi mein, saath mein darshan.', note: 'Agli baar bhi Bhagwan ke saamne aapka haath mere haath mein hoga 🙏' },
        { photo: null, emoji: '🛣️', title: 'Lambi Long Drives', date: 'Coming soon', description: 'Naye raaste, purane gaane, aur ek rose.', note: 'Driver main, aur meri favourite passenger hamesha aap 🌹' },
        { photo: null, emoji: '🏡', title: 'Hamara ghar', date: 'One day', description: 'Ek chhota sa mandir, do kursiyaan, aur chai.', note: 'Aur raat ko Maggi, bilkul humare style mein 🍜' },
      ],
    },
  ] as MuseumRoom[],

  // Mission 14: relationship timeline (in order)
  timeline: [
    { date: 'Chapter 1', emoji: '👋', title: 'Pehli mulaqat', text: 'Ek "Hi" se shuru hua sab. Kise pata tha ye "Hi" forever ban jayega.' },
    { date: 'Chapter 2', emoji: '☕', title: 'Pehli date', text: 'Long Drive, Nervous Bate, Rose, Temple, aur dil — gaya kaam se.' },
    { date: 'Chapter 3', emoji: '📞', title: 'Raat bhar ki calls', text: 'Neend ki kurbaani, par worth it.' },
    { date: 'Chapter 4', emoji: '💘', title: '"I love you"', text: 'Teen words, ek dhadakta dil, aur aapka "me too" 🥹' },
    { date: 'Chapter 5', emoji: '🎂', title: 'Aapka birthday', text: 'Aaj. 23 December. Aur ye app — aapke liye ek chhoti si duniya.' },
    { date: 'Next chapter', emoji: '♾️', title: 'Forever', text: 'Isko hum saath likhenge. Page by page.' },
  ] as { date: string; emoji: string; title: string; text: string }[],

  // ─────────────────────── 7. 100 REASONS WHY I LOVE YOU ───────────────────────
  reasons: [
    'I love your smile.',
    'I love the way you laugh.',
    'I love your little expressions.',
    'I love how you make ordinary moments special.',
    'I love being able to share my day with you.',
    'I love how you say my name.',
    'I love the way your eyes light up when you are excited.',
    'I love your cute gussa (even when it scares me).',
    'I love how you remember tiny details about me.',
    'I love your random 2 AM thoughts.',
    'I love how you care for everyone around you.',
    'I love that you are my best friend.',
    'I love the way you hold my hand.',
    'I love how you make chai feel like a celebration.',
    'I love your honesty, even when it hurts my ego.',
    'I love that you laugh at my bad jokes.',
    'I love the way you get excited about food.',
    'I love your Dosa obsession.',
    'I love how you make me want to be a better person.',
    'I love your voice on the phone.',
    'I love the way you say "pagal".',
    'I love how you take 45 minutes for "5 minutes".',
    'I love your selfie face.',
    'I love how you look when you are sleepy.',
    'I love your good morning texts.',
    'I love your good night texts even more.',
    'I love that you believe in me.',
    'I love how strong you are.',
    'I love how soft your heart is.',
    'I love your dramatic stories.',
    'I love your hugs — they fix everything.',
    'I love the way you dance when you think no one is watching.',
    'I love your taste in music.',
    'I love that you sing along even when you forget the lyrics.',
    'I love your patience with me.',
    'I love how you forgive.',
    'I love the way you fight for us.',
    'I love your dreams.',
    'I love being a part of your dreams.',
    'I love how you look at me.',
    'I love that you are mine.',
    'I love how you make long drives short.',
    'I love your love for long drives.',
    'I love your "ek aur photo, last wali".',
    'I love how you make me feel at home.',
    'I love your silly nicknames for me.',
    'I love your stubbornness (most of the time).',
    'I love how you get shy when I compliment you.',
    'I love your blush.',
    'I love your kindness to strangers.',
    'I love your love for your family.',
    'I love the way you make plans.',
    'I love that you cancel plans for Chai.',
    'I love how you think out loud.',
    'I love your ideas.',
    'I love your curiosity.',
    'I love your "suno na".',
    'I love that you call me first when something happens.',
    'I love how safe I feel with you.',
    'I love your sense of humour.',
    'I love your cute angry texts with lots of full stops.',
    'I love how you make me laugh till my stomach hurts.',
    'I love your hair, especially when it is messy.',
    'I love your fashion sense.',
    'I love that you steal my hoodies.',
    'I love your tiny victory dances.',
    'I love how you celebrate my wins like your own.',
    'I love how you hold me together on bad days.',
    'I love the way you listen.',
    'I love that you notice when I am quiet.',
    'I love the way you say sorry with food.',
    'I love your love for sunsets.',
    'I love watching you watch the sky.',
    'I love your childlike excitement for birthdays.',
    'I love your faith.',
    'I love how you remember our dates better than me.',
    'I love your memory for every fight we ever had (seriously).',
    'I love your "I told you so" face.',
    'I love the way you take care of me when I am sick.',
    'I love your hands.',
    'I love your forehead kisses.',
    'I love how you make every festival brighter.',
    'I love your love for pani puri.',
    'I love how you make me try new things.',
    'I love that you are not afraid to be yourself.',
    'I love the way you light up a room.',
    'I love your confidence.',
    'I love your little insecurities too, because they are yours.',
    'I love being the reason you smile (sometimes).',
    'I love how our silence is comfortable.',
    'I love our inside jokes.',
    'I love the future I see with you.',
    'I love that you said yes.',
    'I love how you are becoming my family.',
    'I love that every day with you feels like a new chapter.',
    'I love you on your best days and your worst days.',
    'I love that I get to celebrate your birthday.',
    'I love that you are you.',
    'I love you more than Chai. And that is saying something.',
    'I love you — and there is no 101st reason needed.',
  ],

  // ─────────────────────────────── 8. VOICE BOX ───────────────────────────────
  voiceCategories: {
    morning: { title: 'Good Morning', emoji: '☀️', color: '#FFCC80' },
    missing: { title: 'Missing Me?', emoji: '🥺', color: '#B39DDB' },
    smile: { title: 'Smile Please', emoji: '😊', color: '#F48FB1' },
    love: { title: 'I Love You', emoji: '❤️', color: '#C2185B' },
    hug: { title: 'Virtual Hug', emoji: '🤗', color: '#F8BBD0' },
    night: { title: 'Good Night', emoji: '🌙', color: '#7E57C2' },
    birthday: { title: 'Birthday Special', emoji: '🎂', color: '#B76E79' },
  } as Record<VoiceCategory, { title: string; emoji: string; color: string }>,
  // 🎙️ Record your voice, save e.g. assets/audio/voice/good-morning.mp3, then change `file: null`
  //    to `file: require('../../assets/audio/voice/good-morning.mp3')`
  voiceNotes: [
    { id: 'vm-morning', category: 'morning', title: 'Utho Princess ☀️', file: require('../../assets/audio/voice/good-morning-voicenote.mp3'), note: 'Subah ki pehli awaaz meri ho, ye mera haq hai.' },
    { id: 'vm-missing', category: 'missing', title: 'Jab main paas nahi hoon', file: require('../../assets/audio/voice/missing-voicenote.mp3'), note: 'Aankhein band karo, aur suno.' },
    { id: 'vm-smile', category: 'smile', title: 'Ek smile do na 😊', file: require('../../assets/audio/voice/smile-voicenote.mp3'), note: 'Guaranteed smile, warna paise wapas.' },
    { id: 'vm-love', category: 'love', title: 'Teen words', file: require('../../assets/audio/voice/iloveu-voicenote.mp3'), note: 'Jitni baar bhi suno, kam hai.' },
    { id: 'vm-hug', category: 'hug', title: 'Tight wala hug 🤗', file: require('../../assets/audio/voice/virtualhug-voicenote.mp3'), note: 'Phone ko seene se lagao. Haan, seriously.' },
    { id: 'vm-night', category: 'night', title: 'So jao meri jaan 🌙', file: require('../../assets/audio/voice/goodnight-voicenote.mp3'), note: 'Aapki lori, meri awaaz mein.' },
    { id: 'vm-birthday', category: 'birthday', title: 'Happy Birthday, Su 🎂', file: require('../../assets/audio/voice/birthday-voicenote.mp3'), note: 'Ye sabse special recording hai.' },
  ] as VoiceNote[],

  // ──────────────────────── 9. MAKE ME SMILE (random happiness) ────────────────────────
  happiness: [
    { type: 'compliment', text: 'Aap jab hasti ho, to lagta hai duniya ka volume thoda sa badh gaya 🎶' },
    { type: 'compliment', text: 'Aapki aankhein meri favourite jagah hain. Wahan main kho jaana chahta hoon.' },
    { type: 'compliment', text: 'Aap bina makeup ke bhi "filter" lagti ho. Unfair hai ye.' },
    { type: 'compliment', text: 'Aapki awaaz meri playlist ka sabse best gaana hai.' },
    { type: 'compliment', text: 'Aap sundar ho. Andar se bhi, bahar se bhi. Double sundar.' },
    { type: 'compliment', text: 'Aap itni pyaari ho ki teddy bears bhi jalte honge 🧸' },
    { type: 'joke', text: 'Doctor: "Aapko kya problem hai?" Main: "Mera dil kisi aur ke paas hai." Doctor: "Transplant?" Main: "Nahi, wo Su ke paas hai, wahi theek hai" 😂' },
    { type: 'joke', text: 'Aap Maggi jaisi ho — 2 minute mein dil mein aa gayi, aur ab nikalne ka naam hi nahi 🍜' },
    { type: 'joke', text: 'Mera WiFi aur aap ek jaise ho: thoda door jao to signal weak ho jata hai 📶' },
    { type: 'joke', text: 'Aap Google ho kya? Kyunki main jo bhi dhoondhta hoon, sab aap mein milta hai 🔍' },
    { type: 'joke', text: 'Agar pyaar karna crime hota, to main life imprisonment ke liye khud surrender karta 🚔' },
    { type: 'joke', text: 'Aapka gussa aur mera WiFi bill — dono kabhi bhi badh jaate hain 😅' },
    { type: 'love', text: 'Main aapse pyaar karta hoon. Kal se zyada, kal se kam.' },
    { type: 'love', text: 'Aap meri aadat bhi ho aur zaroorat bhi.' },
    { type: 'love', text: 'Aapke saath har din "Happy" wala din hai. Birthday to bas bahana hai.' },
    { type: 'love', text: 'Agar mujhe phir se choose karna pade, to main phir aapko hi choose karunga. Har baar.' },
    { type: 'love', text: 'Ghar wo nahi jahan deewarein hon. Ghar wo hai jahan aap ho 🏡' },
    { type: 'love', text: 'Aap meri duaon ka jawab ho 🙏' },
    { type: 'memory', text: 'Yaad hai pehli date pe coffee thandi ho gayi thi? Main aaj bhi wo din replay karta hoon ☕' },
    { type: 'memory', text: 'Wo thandi wali Maggi yaad hai? Mithi zyada thai, par pyaar usse bhi zyada 🍜' },
    { type: 'memory', text: 'Raat 2 baje ki wo call — jab humne "bas 5 minute aur" 10 baar bola 📞' },
    { type: 'memory', text: 'Hamari pehli blurry selfie. Aaj bhi meri favourite photo hai 🤳' },
    { type: 'memory', text: 'Wo din jab aapne pehli baar "pagal" bola tha. Us din se main officially pagal hoon 🙈' },
    { type: 'challenge', text: 'Mini challenge: abhi mirror mein dekho aur bolo "I am awesome". Main wait kar raha hoon 😌' },
    { type: 'challenge', text: 'Mini challenge: mujhe 3 emojis mein batao ki aap abhi kaisa feel kar rahi ho 📱' },
    { type: 'challenge', text: 'Mini challenge: 10 second ke liye sabse badi smile karo. Timer start! 😁' },
    { type: 'challenge', text: 'Mini challenge: apni favourite photo of us mujhe bhejo 📸' },
    { type: 'challenge', text: 'Mini challenge: mujhe ek voice note bhejo jisme sirf "hmm" ho 😂' },
    { type: 'challenge', text: 'Mini challenge: Aaj khud ko ek compliment do. Aur haan, genuinely dena! 🥰' },
    { type: 'challenge', text: 'Mini challenge: Apni cutest selfie click karo aur mujhe bhejo 📸' },
    { type: 'challenge', text: 'Mini challenge: 5 seconds ke liye apni aankhein band karo aur apni favourite memory yaad karo ✨' },
    { type: 'challenge', text: 'Mini challenge: Mirror mein dekho aur bolo "Main kisi princess se kam nahi hoon" 👑' },
    { type: 'challenge', text: 'Mini challenge: Apne aaj ke mood ko ek Bollywood movie title do 🎬' },
    { type: 'challenge', text: 'Mini challenge: Apni smile ka ek naam rakho. Kya naam hoga? 😁' },
    { type: 'challenge', text: 'Mini challenge: Mujhe apni current mood wali ek GIF bhejo 😂' },
    { type: 'challenge', text: 'Mini challenge: Aaj ki apni ek favourite moment share karo ❤️' },
    { type: 'challenge', text: 'Mini challenge: Mujhe bina kisi reason ke ek random funny voice note bhejo 🤣' },
    { type: 'challenge', text: 'Mini challenge: 10 seconds tak bina hase serious face maintain karo 😂' },
    { type: 'challenge', text: 'Mini challenge: Apne naam ka ek funny full form banao 😜' },
    { type: 'challenge', text: 'Mini challenge: Kisi cartoon character ki awaaz mein hello bolo 🎤' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek aisa emoji bhejo jo tumhari personality describe kare 🤭' },
    { type: 'challenge', text: 'Mini challenge: Apne room mein sabse random object ki photo bhejo 📸' },
    { type: 'challenge', text: 'Mini challenge: Ek tongue twister 3 baar fast bolo. Recording allowed! 😂' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek imaginary award do aur uska naam bhi batao 🏆' },
    { type: 'challenge', text: 'Mini challenge: Hamari first conversation ki koi ek baat yaad karke batao ❤️' },
    { type: 'challenge', text: 'Mini challenge: Buggu ko 3 words mein describe karo. Soch samajh ke! 🙈' },
    { type: 'challenge', text: 'Mini challenge: Hamari next date ke liye ek cute idea suggest karo 🌹' },
    { type: 'challenge', text: 'Mini challenge: Hamari favourite memory ka ek song choose karo 🎶' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek random reason batao ki tumhe mere saath time spend karna kyun pasand hai ❤️' },
    { type: 'challenge', text: 'Mini challenge: Hamare future home ke liye ek cute name suggest karo 🏡' },
    { type: 'challenge', text: 'Mini challenge: Hamari ek imaginary vacation destination choose karo ✈️' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek imaginary handwritten love note ki first line bhejo 💌' },
    { type: 'challenge', text: 'Mini challenge: Hamari first conversation ki koi ek baat yaad karke batao ❤️' },
    { type: 'challenge', text: 'Mini challenge: Buggu ko 3 words mein describe karo. Soch samajh ke! 🙈' },
    { type: 'challenge', text: 'Mini challenge: Hamari next date ke liye ek cute idea suggest karo 🌹' },
    { type: 'challenge', text: 'Mini challenge: Hamari favourite memory ka ek song choose karo 🎶' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek random reason batao ki tumhe mere saath time spend karna kyun pasand hai ❤️' },
    { type: 'challenge', text: 'Mini challenge: Hamare future home ke liye ek cute name suggest karo 🏡' },
    { type: 'challenge', text: 'Mini challenge: Hamari ek imaginary vacation destination choose karo ✈️' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek imaginary handwritten love note ki first line bhejo 💌' },
    { type: 'challenge', text: 'Mini challenge: Apne current mood ka ek chhota sa doodle banao 🎨' },
    { type: 'challenge', text: 'Mini challenge: Hamari love story ka ek funny movie title suggest karo 🎬' },
    { type: 'challenge', text: 'Mini challenge: Apne dream birthday celebration ki ek line mein description do 🎂' },
    { type: 'challenge', text: 'Mini challenge: Sirf 5 emojis mein apna aaj ka din explain karo 🌈' },
    { type: 'challenge', text: 'Mini challenge: Ek imaginary chocolate invent karo aur uska naam rakho 🍫' },
    { type: 'challenge', text: 'Mini challenge: Agar tum ek din ke liye cartoon character ban sakti, toh kaun hoti? 🦄' },
    { type: 'challenge', text: 'Mini challenge: Mere liye ek cute nickname invent karo. Existing wala nahi! 🤭' },
    { type: 'challenge', text: 'Mini challenge: Ham dono ke liye ek couple superhero name invent karo 🦸‍♀️' },
    { type: 'challenge', text: 'Mini challenge: Apne current mood ka ek chhota sa doodle banao 🎨' },
    { type: 'challenge', text: 'Mini challenge: Hamari love story ka ek funny movie title suggest karo 🎬' },
    { type: 'challenge', text: 'Mini challenge: Apne dream birthday celebration ki ek line mein description do 🎂' },
    { type: 'challenge', text: 'Mini challenge: Sirf 5 emojis mein apna aaj ka din explain karo 🌈' },
    { type: 'challenge', text: 'Mini challenge: Ek imaginary chocolate invent karo aur uska naam rakho 🍫' },
    { type: 'challenge', text: 'Mini challenge: Agar tum ek din ke liye cartoon character ban sakti, toh kaun hoti? 🦄' },
    { type: 'challenge', text: 'Mini challenge: Mere liye ek cute nickname invent karo. Existing wala nahi! 🤭' },
    { type: 'challenge', text: 'Mini challenge: Ham dono ke liye ek couple superhero name invent karo 🦸‍♀️' },
    { type: 'challenge', text: 'Mini challenge: Aaj apne future self ko ek chhota sa motivational message likho ✨' },
    { type: 'challenge', text: 'Mini challenge: Apni life ki 3 little things batao jo tumhe genuinely happy karti hain 🌸' },
    { type: 'challenge', text: 'Mini challenge: Mujhe ek aisi baat batao jo tum chahti ho ki main hamesha yaad rakhun ❤️' },
    { type: 'challenge', text: 'Mini challenge: Apni favourite childhood memory share karo 🧸' },
    { type: 'challenge', text: 'Mini challenge: Aaj kisi ek person ko genuinely compliment do 🌷' },
    { type: 'challenge', text: 'Mini challenge: Hamari ek aisi memory batao jise tum dobara experience karna chahogi 🥹' },
    { type: 'challenge', text: 'Mini challenge: Apne dream life ko sirf 3 words mein describe karo 💫' },
    { type: 'challenge', text: 'Mini challenge: Buggu ke liye ek random appreciation message likho. No overthinking! 💗' },
    { type: 'question', text: 'Surprise question: agar hum kal kahin bhi ja sakte, to aap kahan jaati? 🌍' },
    { type: 'question', text: 'Surprise question: meri kaunsi aadat aapko sabse zyada irritate karti hai? (Sach bolna 😅)' },
    { type: 'question', text: 'Surprise question: humari kaunsi memory aap baar baar jeena chahogi?' },
    { type: 'question', text: 'Surprise question: main aapko kis naam se bulaun to sabse zyada pyaar aata hai?' },
    { type: 'question', text: 'Surprise question: aapka perfect Sunday kaisa hoga — mere saath?' },
    { type: 'hug', text: '🤗 Virtual hug sent! Duration: jab tak aap smile na karo.' },
    { type: 'hug', text: '🫂 Ye wala hug thoda tight hai. Saans lena allowed hai.' },
    { type: 'hug', text: '🤗 Hug delivery boy: "Madam, 1 extra-large hug aapke naam pe aaya hai."' },
    { type: 'hug', text: '🧸 Teddy hug activated. Isme pyaar zyada hai, roo kam.' },
    { type: 'hug', text: '🤗 Phone ko seene se lagao. Ho gaya hug. Science hai ye.' },
  ] as HappinessItem[],

  // ──────────────────────────── 10. FORTUNE TELLER ────────────────────────────
  fortunes: [
    'Your future contains unlimited Dosa dates.',
    'Warning: One particular person will keep annoying you forever.',
    'Your upcoming days are predicted to contain lots of laughter, random surprises and endless love.',
    'The crystal ball sees… a boy who will forget everything except your birthday.',
    // ❤️ Romantic Predictions
    "Aapki kismat mein ek aisa insaan likha hai jo aapko har din 'I Love You' bolkar bhi kabhi bore nahi hoga. (Hint: Main hoon!) ❤️",
    "Coming soon: Ek long drive, favourite gaane, roadside chai aur aapke favourite insaan ka saath.",
    "Bhagwan ne aapko smile di hai, aur mujhe aapki smile dekhne ki duty. Dono apna kaam achhe se kar rahe hain. ❤️",
    "Prediction: Aapki life mein hugs ki kami kabhi nahi hogi. Supply unlimited hai!",
    "Aapke future mein ek aisa ghar dikhaai de raha hai jahan pyaar zyada aur remote control ke liye ladai thodi zyada hogi. 😂",
    "Aane wale waqt mein koi aapko itna pyaar karega ki aap khud kahogi, 'Bas karo yaar, kitna pyaar karte ho!' ",
    "Stars keh rahe hain ki aapki aankhon mein dekhkar koi har baar apni saari problems bhool jaata hai.",
    "Aapke naam ke saath kisi ka surname judne ka sapna universe ne save kar rakha hai. 😉",
    "Aapki life mein ek permanent forehead-kiss department khulne wala hai. Manager: Main! 😘",
    "Aapki kismat mein har birthday par ek naya surprise aur har din thoda extra pyaar likha hai.",
    // 😂 Cute Indian Couple Humour
    "Aap aaj kam se kam 29 baar smile karogi. Aur 30vi smile meri wajah se hogi.",
    "Warning: Aapka future husband aapki har baat maanega... bas kabhi-kabhi 2 minute late samjhega. 😂",
    "Aapki kundali mein likha hai: Ek banda aapke nakhre uthayega aur khud ko lucky samjhega.",
    "Aapki life mein shopping bags badhne wale hain aur meri savings thodi kam hone wali hain. 😂",
    "Stars predict kar rahe hain ki aap hamesha right rahogi. Chahe Google kuch bhi kahe!",
    "Aapke future mein ek serious discussion hoga: Aaj Kahan banayein ya order karein?",
    "Aane wale dino mein koi aapse poochega: 'Gussa ho?' Aur aapka jawab hoga: 'Nahi toh!' Universe knows the truth. 😂",
    "Aapko ek aisa partner milne wala hai jo aapki 100 photos click karega aur aap kahogi: Ek bhi achhi nahi aayi!",
    "Prediction: Aapka mood swings aur meri patience ka rishta agle 100 saal tak chalega.",
    "Aapke future mein chai, samose, gossip aur endless bakbak ka full package hai.",
    // 💕 Filmy Bollywood Romance
    "Picture abhi baaki hai meri jaan! Aapki love story ke best scenes abhi aane wale hain.",
    "Universe keh raha hai: Ek din aapki entry hogi aur kisi ka background music automatically bajne lagega. ❤️",
    "Aapki life mein ek Shah Rukh Khan type romance nahi, balki ek real-life wala pagal insaan hai jo aapko dil se chahta hai.",
    "Aapke future mein baarish, ek umbrella aur do log hain. Umbrella chhota hoga, pyaar nahi.",
    "Kismat ka signal clear hai: Aapki smile ke saamne duniya ki saari lighting fail hai.",
    "Ek din koi aapko dekhega aur sochega: Yaar, isse zyada beautiful coincidence meri life mein ho hi nahi sakta.",
    "Aapki love story mein interval ho sakta hai, par picture kabhi khatam nahi honi chahiye.",
    "Stars keh rahe hain ki aapke naam ka ek gaana kisi ke dil mein permanently repeat mode par hai.",
    "Aapki life mein ek hero hai jo six-pack se nahi, six promises se impress karega: respect, loyalty, care, honesty, laughter aur endless love.",
    "Aapki smile ke liye koi bina reason bhi romantic dialogues bolne ko ready hai. 😂",
    // 🏡 Indian Future & Shaadi Dreams
    "Aapke future ghar mein ek corner sirf aapki photos aur memories ke naam hoga.",
    "Prediction: Sunday morning ki chai aur aapke saath ki baatein sabse favourite routine banne wali hain.",
    "Aapke future mein bahut saari family functions, matching outfits aur ek banda jo photos mein seedha khada nahi ho paata.",
    "Ek din aap dono milkar ghar decorate karoge. Aur final decision obviously aapka hoga. 😂",
    "Aapki future kitchen mein Maggi, chai aur kuch secret recipes ki permanent jagah hogi.",
    "Aapki kismat mein festivals par matching outfits aur random couple photos likhi hain.",
    "Stars bol rahe hain ki aapke ghar mein laughter ki awaaz kabhi kam nahi hogi.",
    "Aane wale saalon mein aap dono ki memories ka collection itna bada hoga ki phone storage full ho jayegi.",
    "Ek din aapko realise hoga ki sabse achhi destination koi jagah nahi, balki kisi apne ke saath ka safar hai.",
    "Aapke future mein ek cute sa argument hoga: 'AC ka temperature kaun decide karega?' Universe ne jawab reserve rakha hai. 😂",
    // 🌍 Adventures & Surprises
    "Coming soon: Ek mountain trip, thandi hawa, garam chai aur aapka favourite travel partner.",
    "Aapki bucket list dheere-dheere complete hogi, aur har tick ke saath ek nayi memory banegi.",
    "Aapke future mein ek random road trip hai jiska destination se zyada maza raste mein aayega.",
    "Fortune: Aapko ek surprise milega. Kya hai, ye batana mana hai. 🤫",
    "Aapki life mein itni beautiful memories aane wali hain ki aapko unke liye alag album banana padega.",
    "Aapke future mein ek sunset, do cups of chai aur duniya se door kuch peaceful moments hain.",
    "Aaj ka lucky number 23, lucky colour pink aur lucky person... obviously main! 😂",
    "Aapki life mein random ice cream dates aur bina planning ke long drives badhne wali hain.",
    "Aapki har chhoti wish kisi ke liye ek special mission banne wali hai.",
    "Final prediction: Aapko duniya ka saara happiness mile, aapki har genuine wish poori ho aur aapki smile kabhi kam na ho. Aur haan, main hamesha aapki team mein rahunga. ❤️",
    'Your love story will be someone else’s favourite story one day.',
    'Prediction: today’s cake will be finished in record time.',
    'The spirits say: drink water, eat on time, and text him back 😌',
  ],

  // ──────────────────────────── 11. BUCKET LIST ────────────────────────────
  bucketList: [
    'Watch the sunrise together 🌅', 'Go on a random road trip 🚗', 'Cook something together 🍳', 'Visit our dream destination ✈️',
    'Celebrate another birthday together 🎂', 'Watch stars together ✨', 'Have a Dosa date 🍜', 'Take silly pictures together 🤪',
    'Dance in the rain 🌧️', 'Go camping under the stars ⛺', 'Learn a dance together 💃', 'Watch a movie marathon in pajamas 🎬',
    'Plant a tree together 🌳', 'Take a pottery class 🏺', 'Write letters to our future selves ✉️', 'Ride a hot air balloon 🎈',
    'Visit a snowy place together ❄️', 'Have a picnic in a park 🧺', 'Build a blanket fort 🏰', 'Go on a food crawl 🍢',
    'Watch a sunset on a beach 🏖️', 'Adopt a pet together 🐶', 'Recreate our first date ☕', 'Do a couples photoshoot 📸',
    'Grow old together 👵👴',
  ],

  // ──────────────────────────── 12. GIFT SHOP ────────────────────────────
  gifts: [
    { id: 'pink-heart', emoji: '💗', name: 'Pink Heart', price: 10, rewardLabel: 'Cute message', description: 'Ek pyaara sa message, sirf aapke liye.' },
    { id: 'love-letter', emoji: '💌', name: 'Love Letter', price: 20, rewardLabel: 'Secret letter', description: 'Ek secret letter, jo kahin aur nahi milega.' },
    { id: 'memory-box', emoji: '📦', name: 'Memory Box', price: 30, rewardLabel: 'Unlock a photo', description: 'Ek chhupi hui photo unlock karo.' },
    { id: 'mystery-box', emoji: '🎁', name: 'Mystery Box', price: 40, rewardLabel: 'Random surprise', description: 'Andar kya hai? Kholo to pata chalega.' },
    { id: 'birthday-crown', emoji: '👑', name: 'Birthday Crown', price: 50, rewardLabel: 'Birthday Queen Certificate', description: 'Official certificate. Framed. Royal.' },
    { id: 'golden-ticket', emoji: '🎫', name: 'Golden Ticket', price: 100, rewardLabel: 'Real-life surprise from me', description: 'Ek asli surprise. Screen pe nahi — real life mein.' },
  ] as Gift[],
  pinkHeartMessage: 'Ye pink heart aapka hai 💗 Isme koi battery nahi hai, ye sirf aapke pyaar se chalta hai. Kabhi band nahi hoga.',
  mysterySurprises: [
    'Mystery revealed: 1 din ke liye main aapka personal photographer. Unlimited retakes 📸',
    'Mystery revealed: Ek surprise gift aapke ghar aa raha hai… kab? Ye bhi surprise hai 🎁',
    'Mystery revealed: 1 "you win" card — next argument automatically aap jeetogi 🏆',
    'Mystery revealed: Ek coupon for 10 genuine compliments. Expiry date: NEVER! 🥰',
    'Mystery revealed: Ek mystery outing… destination sirf mujhe pata hai. Aap bas ready rehna! 🚗',
  ],
  // 🎫 THE GOLDEN TICKET — write your real-life promise here
  goldenTicket: {
    title: 'GOLDEN TICKET',
    subtitle: 'Admit One Princess 👑',
    promise: 'Ye ticket valid hai ek poore "Su Day" ke liye: aap jo bolo wahi hoga — breakfast in bed se lekar aapki favourite jagah ki trip tak. Aur us din ke end mein ek surprise jo main abhi nahi bataunga 🤫',
    howToRedeem: 'Is screen ka screenshot lo aur mujhe bhejo. Ticket kabhi expire nahi hota.',
  },
  certificate: {
    title: 'Certificate of Royalty',
    body: (name: string) => `This is to officially certify that Shalu Mandliya (Su❤️) is the one and only BIRTHDAY QUEEN of 23 December, ruler of one heart, owner of unlimited hugs and the most loved person in this little world.`,
    signedBy: myName,
  },

  // ──────────────────────────── 13. ACHIEVEMENTS ────────────────────────────
  achievementReward: { xp: 50, coins: 10 },
  superstarXp: 1500,
  happinessQueenTaps: 10,
  achievements: [
    { id: 'first-mission', emoji: '🚀', title: 'First Mission Completed', description: 'Pehla mission complete kiya.' },
    { id: 'heart-collector', emoji: '💗', title: 'Heart Collector', description: 'Catch My Love mein 15 dil pakde.' },
    { id: 'memory-explorer', emoji: '🏛️', title: 'Memory Explorer', description: 'Love Museum ke saare 5 rooms ghoome.' },
    { id: 'love-quiz-champion', emoji: '🏆', title: 'Love Quiz Champion', description: 'Kisi bhi love quiz mein perfect score.' },
    { id: 'happiness-queen', emoji: '😊', title: 'Happiness Queen', description: '"Make Me Smile" 10 baar dabaya.' },
    { id: 'secret-finder', emoji: '🕵️‍♀️', title: 'Secret Finder', description: 'Hidden hearts dhoondhe aur ek secret code crack kiya.' },
    { id: 'birthday-superstar', emoji: '🌟', title: 'Birthday Superstar', description: '1500 XP kamaaye.' },
    { id: 'mission-23', emoji: '🎂', title: 'Mission 23 Completed', description: 'Saare 23 missions complete!' },
  ] as Achievement[],

  // ───────────────────────── 14. 24-HOUR BIRTHDAY ADVENTURE ─────────────────────────
  // Only a suggestion — everything is always unlocked, whatever the time.
  schedule: [
    { time: '08:00', emoji: '☀️', title: 'Wake Up Princess', description: 'Meri good morning voice note sun lo.', route: '/voice-box' },
    { time: '09:00', emoji: '😁', title: 'Smile Challenge', description: '"Make Me Smile" dabao.', route: '/happiness' },
    { time: '10:00', emoji: '🏛️', title: 'Memory Lane', description: 'Love Museum ghoomo.', route: '/museum' },
    { time: '11:00', emoji: '💞', title: 'Love Quiz', description: 'The Relationship Quiz.', route: '/missions/7' },
    { time: '12:00', emoji: '💌', title: 'Secret Envelope', description: 'Sealed letter kholo.', route: '/missions/9' },
    { time: '13:00', emoji: '🥂', title: 'Dream Lunch Challenge', description: 'Apni dream date design karo.', route: '/missions/18' },
    { time: '14:00', emoji: '🔎', title: 'Hidden Heart Hunt', description: '5 chhupe dil dhoondo.', route: '/missions/8' },
    { time: '15:00', emoji: '🎟️', title: 'Compliment Machine', description: 'Scratch cards ghiso.', route: '/arcade/scratch-card' },
    { time: '16:00', emoji: '🎡', title: 'Happiness Wheel', description: 'Love Wheel ghumao.', route: '/arcade/love-wheel' },
    { time: '17:00', emoji: '📝', title: 'Our Future Bucket List', description: 'Sapne tick karo.', route: '/bucket-list' },
    { time: '18:00', emoji: '🗝️', title: 'Secret Code Challenge', description: 'Love Vault kholo.', route: '/arcade/secret-code' },
    { time: '19:00', emoji: '🔮', title: 'Special Surprise', description: 'Crystal ball se poochho.', route: '/fortune' },
    { time: '20:00', emoji: '🎂', title: 'Birthday Cake Celebration', description: 'Candles phoonko!', route: '/journey?step=2' },
    { time: '21:00', emoji: '❤️', title: 'Final Birthday Letter', description: 'Aakhri surprise.', route: '/final-surprise' },
  ] as ScheduleItem[],

  // ──────────────────────────── 15. FINAL SURPRISE ────────────────────────────
  finalSurprise: {
    // played in the final surprise (any local file); falls back to the main music
    music: require('../../assets/audio/TeresangYara.mp3') as number | null,
    // your personal voice message for the final reveal (record & add, see VOICE BOX above)
    voiceMessage: null as number | null,
    letter: `Meri jaan,\n\nPata nahi kab aap meri aadat se meri zaroorat ban gayi. Aapki hasi meri sabse favourite jagah hai. Is saal bhi, aane wale har saal bhi, bas aapka haath pakad ke chalna chahta hoon.\n\nHappy Birthday! 🎂\n\nHamesha aapka,\n${myName}❤️ (Buggu)`,
    message: `23 December is your birthday, but honestly, the biggest gift is that I get to be a part of your life.\n\nI don't promise a perfect love story, but I promise to keep making our story beautiful, one memory at a time.\n\nThank you for being you.\n\nHappy Birthday, my favourite human. ❤️`,
    gallery: [
      { photo: require('../../assets/images/memories/temple/9.png'), emoji: '☕', caption: 'Where it began' },
      { photo: require('../../assets/images/memories/foodies/27.png'), emoji: '🤳', caption: 'Our blurry selfie' },
      { photo: require('../../assets/images/memories/ankhome/2.png'), emoji: '🌅', caption: 'That long walk' },
      { photo: require('../../assets/images/memories/firstMoments/30.png'), emoji: '♾️', caption: 'Forever starts now' },
    ] as { photo: Img; emoji: string; caption: string }[],
    // 🔒 Revealed by the "ONE LAST SURPRISE" button — write your own hidden message here
    oneLastSurprise: 'Birthday toh har saal aayega, par aapke saath har saal celebrate karna meri favourite wish hai. Ab phone rakho aur darwaze ki taraf dekho… 🚪❤️',
  },

  // ───────────── 16. THE ORIGINAL 5-LAYER BIRTHDAY JOURNEY (your first version) ─────────────
  classic: {
    theme: { grad: ['#FBD3E0', '#E4D6F7', '#FFF5EE'], bg: '#FFF5EE', pink: '#F7C6D4', lavender: '#D9CCF2', wine: '#6D1230', rose: '#B76E79', cream: '#FFFDF8' },
    moods: [
      ['#FBD3E0', '#E4D6F7', '#FFF5EE'],
      ['#FBD3E0', '#E4D6F7', '#FFF5EE'],
      ['#F9C3D5', '#E2CBF5', '#FFEFF0'],
      ['#F6B1C8', '#DDBBEF', '#FFE6EB'],
      ['#F29EBA', '#D9AAE8', '#FFDCE5'],
      ['#EE8AAD', '#E199C8', '#FFD1DD'],
    ],
    loveLevels: ['', 'Pehli nazar 🌸', 'Meetha sa pyaar 🍰', 'Dil ki baatein 💌', 'Deewanapan 💞', 'Forever yours ♾️❤️'],
    memoriesTitle: 'Hamari Yaadein 📸',
    memories: [
      { photo: require('../../assets/images/memories/temple/9.png'), emoji: '☕', caption: 'Hamari pehli date', date: 'Jahan sab shuru hua', note: 'Wo din jab coffee thandi ho gayi, par baatein khatam hi nahi hui ❤️' },
      { photo: require('../../assets/images/memories/moonwalk/14.png'), emoji: '🌅', caption: 'Wo lambi walk', date: 'Ek shaam, sirf hum dono', note: 'Sunset bhi sundar tha, par main to sirf aapko dekh raha tha 🌸' },
      { photo: require('../../assets/images/memories/ankhome/2.png'), emoji: '🤳', caption: 'Hamari pehli selfie', date: 'Blurry, par perfect', note: 'Photo hili hui thi, par us din mera dil ekdum steady tha — aapke paas 💕' },
      { photo: require('../../assets/images/memories/moonwalk/14.png'), emoji: '🎶', caption: 'Hamara gaana', date: 'Har baar repeat pe', note: 'Ab har gaane mein aap hi sunai deti ho 🎵' },
      { photo: herPhoto, emoji: '💑', caption: 'Aap aur main', date: 'Aaj, kal, hamesha', note: 'Ye toh bas shuruaat hai, meri jaan. Aur bhi bahut saari yaadein banani hain ♾️' },
    ] as { photo: Img; emoji: string; caption: string; date: string; note: string }[],
    welcomeTitle: 'Happy Birthday, Meri Pyari Su❤️',
    cakeMessage: 'Aaj ka din special hai, kyunki aaj meri duniya ki sabse special girl ka birthday hai!',
    candles: 3,
    // optional: add `photo: require(...)` to any letter to tuck a picture inside it
    letters: [
      { t: 'Open when you miss me 🥺', m: 'Aankhein band karo, ek deep breath lo... main wahin hoon, bas thodi door. Aur haan, abhi call kar lo, main phone ke saath hi baitha hoon (as usual 😜).' },
      { t: 'Open when you need a smile 😊', m: 'Apko pata hai aapki hasi se zyada cute kuch nahi? Wifi signal bhi nahi! Ab smile karo, warna main funny faces bhejunga.' },
      { t: 'Open when you feel special ✨', m: 'Aap special nahi ho, aap SPECIAL EDITION ho. Duniya mein bas ek piece bana, aur wo mere paas hai.' },
      { t: 'Open when you want to know how much I love you 💕', m: 'Chand tak jaana aur wapas aana? Wo to bas shuruaat hai. Main tumse Google Maps pe bhi nahi napa sakta itna pyaar karta hoon.' },
      { t: 'Open when you need motivation 💪', m: 'aap jo bhi karti ho, kamaal karti ho. Aur jab thak jao, yaad rakhna ek banda hai jo aapke liye taali bajane ko hamesha ready hai 👏' },
    ] as { t: string; m: string; photo?: Img }[],
    knowMe: [
      { q: 'Mera favourite khana?', o: ['Paw Bhaji', 'Pizza', 'Dal Bati', 'Idali'], a: 2 },
      { q: 'Main sabse zyada kya karta hoon?', o: ['Code', 'Sona', 'Aapko yaad', 'Sab kuch'], a: 2 },
      { q: 'Mera dream destination?', o: ['Goa', 'Manali', 'Paris', 'Kahin bhi, aapke saath'], a: 3 },
      { q: 'Main kis cheez se darta hoon?', o: ['Cockroach', 'Tumhara gussa', 'Exams', 'Bills'], a: 1 },
      { q: 'Aapko sabse pehle maine kya bola tha?', o: ['Shalu ji', 'Oye', 'Su', 'Yaad nahi 😅'], a: 0 },
    ],
    knowMeResult: [
      { min: 0, text: 'Hmm... thodi aur homework karna padega 😜 Par phir bhi aap meri favourite ho!' },
      { min: 3, text: 'Wah! Aap mujhe kaafi achhe se jaanti ho 😍' },
      { min: 5, text: 'Perfect score! Aap to meri mind reader ho 🧠❤️' },
    ],
    catchMessage: 'Aapne 10 dil pakad liye... aur mera dil to pehle hi aapke paas hai ❤️',
    memoryQuiz: [
      { q: 'Hamari pehli date kahan thi?', o: ['Cafe', 'Mandir', 'Mall', 'Restaurant'], a: 1 },
      { q: 'Hamari pehli meeting kaisi thi?', o: ['Filmy', 'Awkward', 'Funny', 'Sab kuch'], a: 3 },
      { q: 'Hamara favourite song?', o: ['Tere Sang Yara', 'Apna Bana le mujhe', 'Aarz Kiya he', 'Alfaz (Humza Ali)'], a: 0 },
    ],
    memoryResult: 'Hamari yaadein meri sabse keemti property hain ❤️',
    challenges: [
      'Mujhe apni sabse cute smile wali selfie bhejo 🤳',
      'Hamare baare mein ek cheez batao jo aapko pasand hai 💕',
      'Hamari next date destination aap choose karo 🗺️',
      'Mujhe ek cute nickname do 🐻',
      'Hamari favourite memory batao 🌸',
    ],
    unlock: { hint: 'Hint: Apka birthday (DDMM)', code: '2312', message: 'Secret message: Aap meri zindagi ki sabse achhi baat ho. ❤️' },
    finalLetter: `Meri jaan,\n\nPata nahi kab aap meri aadat se meri zaroorat ban gayi. Aapki hasi meri sabse favourite jagah hai. Is saal bhi, aane wale har saal bhi, bas aapka haath pakad ke chalna chahta hoon.\n\nHappy Birthday! 🎂\n\nHamesha aapka,\n${myName}❤️`,
    lastSurprise: 'Birthday toh har saal aayega, par aapke saath har saal celebrate karna meri favourite wish hai. Happy Birthday, meri jaan! ❤️',
  },
};

export type BirthdayConfig = typeof birthdayConfig;
export type { Exhibit, SecretLetter, SecretPhoto };
