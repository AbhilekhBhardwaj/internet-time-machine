import type { SceneName } from "@/components/apps/CanvasVideo";

export interface Comment { u: string; t: string }

/* ---------------- 2005: ClipVault ---------------- */
export interface Clip { id: string; title: string; by: string; views: number; scene: SceneName; desc: string; tags: string[]; comments: Comment[] }
export const CLIPS: Clip[] = [
  { id: "c1", title: "Cat VS Cardboard Box (Round 3)", by: "boxfan_77", views: 1284331, scene: "bounce", desc: "He sat in it. Again. This is the third time this week. Filmed on my dad's digital camera.", tags: ["cat", "funny", "box"], comments: [{ u: "xXmiaXx", t: "lol he totally fits!!! 5 stars" }, { u: "gamer_dave", t: "first!!1" }, { u: "mom_of_cats", t: "My cat does this too :)" }] },
  { id: "c2", title: "Dancing Pixel Man (Original)", by: "pixelpusher", views: 904112, scene: "spectrum", desc: "Made in 2 hours with a free paint program. Please do not steal. (You can steal.)", tags: ["dance", "animation"], comments: [{ u: "Tiff4ny", t: "this is stuck in my head" }, { u: "n00bslayer", t: "how do u make this??" }] },
  { id: "c3", title: "Sunset Drive Home (no music)", by: "roadtripjess", views: 51233, scene: "sunset", desc: "Filmed through the windshield with a webcam duct-taped to the dashboard. Ignore the dashboard.", tags: ["drive", "travel"], comments: [{ u: "wanderer", t: "so peaceful" }, { u: "carguy99", t: "nice dashboard" }] },
  { id: "c4", title: "Soda + Candy Fountain Experiment!!", by: "sciencekid2005", views: 2210554, scene: "plasma", desc: "Do NOT try this inside. We did it in the yard. Mom was NOT mad. (She was a little mad.)", tags: ["science", "experiment"], comments: [{ u: "teacher_t", t: "please wear goggles" }, { u: "bigbird", t: "epic" }, { u: "lurker_x", t: "who else is watching in 2005" }] },
  { id: "c5", title: "Skateboarding Hamster Cam", by: "hammy_cam", views: 340021, scene: "waves", desc: "Hamster strapped to a tiny skateboard. (He was not strapped. He just sat on it.)", tags: ["hamster", "funny"], comments: [{ u: "petlover", t: "so cute omg" }] },
  { id: "c6", title: "Night City from the Roof", by: "urbanlens", views: 78122, scene: "city", desc: "Tripod, 30 second exposure, no filters. The internet will never be this clear again.", tags: ["city", "night"], comments: [{ u: "sk8rboi", t: "sick view" }] },
];

/* ---------------- 2005: Blog ---------------- */
export interface Post { id: string; title: string; date: string; mood: string; music: string; body: string[]; comments: Comment[] }
export const POSTS: Post[] = [
  { id: "p1", title: "i finally got DSL!!!", date: "March 4, 2005", mood: "ecstatic", music: "Chatroom Love", body: ["After 6 years of dial-up my family finally got a real connection. The phone line is FREE now. My sister can talk to her friends again and I can download an entire song in under four minutes.", "I'm not saying it's life-changing, but I watched a video without waiting for it to load. A VIDEO. I think I am living in the future."], comments: [{ u: "Tiff4ny", t: "omg congrats!! can u msn me now?" }] },
  { id: "p2", title: "why my layout changed (again)", date: "February 20, 2005", mood: "creative", music: "Pixel Sunrise", body: ["I spent all weekend learning CSS. The background is now a repeating tile of tiny stars. You might notice it makes the text hard to read. That is called 'atmosphere'.", "Also I put a counter at the bottom. If you're visitor number 1000, you win absolutely nothing."], comments: [{ u: "gamer_dave", t: "stars look sick but i cant read anything lol" }] },
  { id: "p3", title: "burning a mixtape (CD edition)", date: "February 2, 2005", mood: "nostalgic", music: "Midnight Modem", body: ["Burned 18 songs for a friend. Wrote the track list on the disc in marker. This is the most romantic thing that technology allows.", "If anyone knows how to stop the burn from failing at 97% please advise. I've lost four discs."], comments: [{ u: "xXmiaXx", t: "don't multitask while burning!!" }, { u: "n00bslayer", t: "my pc just freezes lol" }] },
  { id: "p4", title: "the school computer lab survival guide", date: "January 15, 2005", mood: "tired", music: "Buffering...", body: ["Rule 1: sit near the window. Rule 2: never stand up, someone will take your PC. Rule 3: the printer does not work, do not ask.", "The teacher says we can only use the computers for research. I have researched four different games this week."], comments: [] },
  { id: "p5", title: "camera phone thoughts", date: "December 28, 2004", mood: "curious", music: "Chatroom Love", body: ["My cousin has a phone with a camera in it. 0.3 megapixels. The pictures look like they were taken through a bowl of soup, but they were taken IN HER POCKET.", "I don't know who would want a camera in their phone. Probably nobody. This will never catch on."], comments: [{ u: "wanderer", t: "bold prediction" }] },
];

/* ---------------- 2005: Forum ---------------- */
export interface Thread { id: string; cat: string; title: string; by: string; replies: Comment[]; views: number; pinned?: boolean }
export const FORUM_CATS = [
  { id: "general", name: "General Chat", desc: "Talk about anything. Please read the rules first." },
  { id: "gaming", name: "Gaming Zone", desc: "Console wars and cheat codes." },
  { id: "music", name: "Music & Mixes", desc: "Share your burned CDs and playlists." },
  { id: "tech", name: "Tech Support", desc: "My computer is making a noise." },
];
export const THREADS: Thread[] = [
  { id: "t1", cat: "general", title: "READ FIRST: Forum rules & signature sizes", by: "Admin_Alex", views: 99120, pinned: true, replies: [{ u: "Admin_Alex", t: "Signatures may be no larger than 400x100 pixels. Flashing text is banned. This means you, Dave." }, { u: "gamer_dave", t: "...fine." }] },
  { id: "t2", cat: "general", title: "What did you do on the internet today?", by: "Tiff4ny", views: 4301, replies: [{ u: "xXmiaXx", t: "Updated my profile for 3 hours and played with the song." }, { u: "n00bslayer", t: "Downloaded 2 songs. One was the wrong song." }] },
  { id: "t3", cat: "gaming", title: "Best cheat codes you remember?", by: "gamer_dave", views: 8812, replies: [{ u: "retroRick", t: "Up Up Down Down Left Right Left Right B A. Never fails." }, { u: "gamer_dave", t: "classic." }] },
  { id: "t4", cat: "gaming", title: "Is the new console worth it?", by: "pixelpusher", views: 2244, replies: [{ u: "bigbird", t: "Wait for the price drop." }] },
  { id: "t5", cat: "music", title: "Post your top 5 songs (CD burn edition)", by: "xXmiaXx", views: 5110, replies: [{ u: "Tiff4ny", t: "1. Chatroom Love 2. Chatroom Love 3. Chatroom Love..." }] },
  { id: "t6", cat: "tech", title: "PC makes a weird beep on startup", by: "newbie_nick", views: 7123, replies: [{ u: "Admin_Alex", t: "One long, two short = graphics card. Reseat it." }, { u: "newbie_nick", t: "IT WORKED. THANK YOU." }] },
  { id: "t7", cat: "tech", title: "How do I get rid of 47 toolbars?", by: "mom_of_cats", views: 19340, replies: [{ u: "Admin_Alex", t: "Control Panel → Add/Remove Programs. Be brave." }] },
];

/* ---------------- 2005: Profile ---------------- */
export const FRIENDS = ["Admin Alex", "Tiff4ny", "xXmiaXx", "gamer_dave", "pixelpusher", "n00bslayer", "retroRick", "roadtripjess"];

/* ---------------- 2015: Feed ---------------- */
export interface FeedPost { id: string; user: string; handle: string; text: string; likes: number; comments: Comment[]; when: string; color: string }
export const FEED: FeedPost[] = [
  { id: "f1", user: "Maya Chen", handle: "@mayabuilds", text: "Flat design isn't about removing things. It's about removing the things that were pretending to be useful.", likes: 842, comments: [{ u: "Leo", t: "Needed this today." }], when: "2h", color: "#ff6b81" },
  { id: "f2", user: "Coffee Collective", handle: "@coffee_co", text: "Monday mood: ☕ + 🎧 + one tab open (it is actually 38 tabs).", likes: 2310, comments: [{ u: "Sam", t: "38?? amateur. I'm at 112." }], when: "3h", color: "#ffa502" },
  { id: "f3", user: "Dev Patel", handle: "@devpatel", text: "Just shipped a feature that adds a hamburger menu. Users can finally find the other hamburger menu.", likes: 4120, comments: [], when: "5h", color: "#1e90ff" },
  { id: "f4", user: "Skyline Daily", handle: "@skylinedaily", text: "Golden hour over the harbor today. No filter, just luck. #sunset", likes: 9830, comments: [{ u: "Ana", t: "Stunning." }, { u: "Jo", t: "Where is this??" }], when: "6h", color: "#2ed573" },
  { id: "f5", user: "Ravi Kapoor", handle: "@ravik", text: "My phone says I have 'Storage Almost Full'. Nobody told me 4,000 photos of the same sandwich counts.", likes: 1522, comments: [{ u: "Maya", t: "Every. Single. One. Is. Different." }], when: "8h", color: "#a55eea" },
  { id: "f6", user: "Hello World", handle: "@helloworld", text: "Remember when we had to wait for a page to load? Me neither. I closed it.", likes: 6021, comments: [], when: "1d", color: "#00b894" },
  { id: "f7", user: "Lena Fischer", handle: "@lena_f", text: "Posted a photo. Checked it 14 times in 3 minutes. Normal behaviour.", likes: 3011, comments: [{ u: "Ravi", t: "It's 15 now." }], when: "1d", color: "#fd79a8" },
  { id: "f8", user: "Tech Weekly", handle: "@techweekly", text: "Wearables are the future. Your wrist now has notifications too. You're welcome. ⌚", likes: 780, comments: [], when: "2d", color: "#0984e3" },
];

/* ---------------- 2015: Photos ---------------- */
export type PhotoKind = "mountains" | "sunset" | "city" | "ocean" | "forest" | "desert" | "aurora" | "neon" | "dunes";
export interface Photo { id: string; kind: PhotoKind; caption: string; by: string; likes: number; comments: Comment[] }
export const PHOTOS: Photo[] = [
  { id: "ph1", kind: "mountains", caption: "Above the clouds. #hike", by: "alpine.anna", likes: 1203, comments: [{ u: "jo", t: "Goals." }] },
  { id: "ph2", kind: "sunset", caption: "Last light of the weekend", by: "dusk.dan", likes: 842, comments: [] },
  { id: "ph3", kind: "city", caption: "Downtown after rain", by: "urban.ella", likes: 2310, comments: [{ u: "ravi", t: "That blue!" }] },
  { id: "ph4", kind: "ocean", caption: "Salt in my hair", by: "waves.will", likes: 651, comments: [] },
  { id: "ph5", kind: "forest", caption: "Morning fog, 6:42am", by: "pine.priya", likes: 1790, comments: [] },
  { id: "ph6", kind: "desert", caption: "Nothing for miles", by: "dune.diego", likes: 520, comments: [] },
  { id: "ph7", kind: "aurora", caption: "Worth the cold", by: "north.nina", likes: 4021, comments: [{ u: "lena", t: "Is this real?!" }] },
  { id: "ph8", kind: "neon", caption: "Tokyo nights (concept)", by: "neon.nate", likes: 3011, comments: [] },
  { id: "ph9", kind: "dunes", caption: "Golden ridge", by: "dune.diego", likes: 902, comments: [] },
];

/* ---------------- 2015: Video platform ---------------- */
export interface Video { id: string; title: string; channel: string; views: string; scene: SceneName; cat: string; desc: string }
export const VIDEO_CATS = ["All", "Music", "Comedy", "Travel", "Tech", "Chill"];
export const VIDEOS: Video[] = [
  { id: "v1", title: "10 Hours of Ocean (Relax)", channel: "Calm Co.", views: "2.1M", scene: "waves", cat: "Chill", desc: "A gentle looped ocean generated live in your browser. No ads. Mostly." },
  { id: "v2", title: "Night City Timelapse", channel: "Urban Lens", views: "812K", scene: "city", cat: "Travel", desc: "A quiet skyline at night as the windows flicker on and off." },
  { id: "v3", title: "I Tried Every Flat Design App", channel: "Maya Builds", views: "403K", scene: "plasma", cat: "Tech", desc: "Everything is a rectangle with rounded corners. Welcome to 2015." },
  { id: "v4", title: "Sunset Roadtrip Vlog Day 3", channel: "Road Vlogs", views: "1.2M", scene: "sunset", cat: "Travel", desc: "Highways, gas stations and one very long sunset." },
  { id: "v5", title: "Hoverboard Fails Compilation", channel: "Fail Factory", views: "9.8M", scene: "bounce", cat: "Comedy", desc: "They said it would hover. It did not hover." },
  { id: "v6", title: "Live Beat Visualizer (Lo-fi)", channel: "Study Beats", views: "5.4M", scene: "spectrum", cat: "Music", desc: "Chill beats to scroll to." },
  { id: "v7", title: "Stargazing in 4K*", channel: "Calm Co.", views: "322K", scene: "stars", cat: "Chill", desc: "*4K not included. Stars are procedurally generated." },
];

/* ---------------- 2015: Trending ---------------- */
export interface Topic { id: string; tag: string; blurb: string; posts: string[]; count: string }
export const TOPICS: Topic[] = [
  { id: "tp1", tag: "#TheDress", count: "2.1M posts", blurb: "A photo of a dress split the internet in half.", posts: ["It's blue and black. I will die on this hill.", "White and gold. My eyes are fine.", "Scientists have joined the chat."] },
  { id: "tp2", tag: "#IceBucket", count: "1.4M posts", blurb: "Charity challenge: ice water, a camera and a friend.", posts: ["Nominated 3 friends. Bucket is ready.", "It was colder than I thought. 10/10 donate.", "My dog also took the challenge."] },
  { id: "tp3", tag: "#SelfieStick", count: "932K posts", blurb: "A stick, a phone, and mild embarrassment.", posts: ["Bought a selfie stick. Regret nothing.", "My arm has never been this long.", "Museum banned them. We found a way."] },
  { id: "tp4", tag: "#FlatDesign", count: "410K posts", blurb: "Skeuomorphism is out, long shadows are in.", posts: ["Long shadows forever.", "RIP gradients, you were glossy.", "Everything is a circle now."] },
  { id: "tp5", tag: "#Throwback", count: "3.3M posts", blurb: "Every Thursday, people post photos of 2005.", posts: ["Me in 2005: flip phone, no worries.", "Found my old MSN screenname. Not telling.", "Dial-up sound still gives me anxiety."] },
  { id: "tp6", tag: "#Live", count: "611K posts", blurb: "Everyone is streaming something.", posts: ["Streaming my lunch. 4 viewers.", "Concert is live! Phones up.", "Breaking: I am about to sneeze."] },
  { id: "tp7", tag: "#Hashtag", count: "88K posts", blurb: "Meta. A hashtag about hashtags.", posts: ["Why do we #hashtag #everything #now", "#blessed", "#nofilter (filter)"] },
];

/* ---------------- 2026: Streaming ---------------- */
export interface Title { id: string; title: string; genre: string; year: number; runtime: string; scene: SceneName; synopsis: string; cast: string[]; hue: number; row: string }
export const TITLES: Title[] = [
  { id: "s1", title: "Signal Lost", genre: "Sci-fi", year: 2026, runtime: "1h 48m", scene: "stars", synopsis: "A deep-space crew loses contact with Earth and realises the silence might be the message.", cast: ["Nova Reyes", "Idris Vale", "Mei Tanaka"], hue: 245, row: "Trending now" },
  { id: "s2", title: "The Last Modem", genre: "Documentary", year: 2025, runtime: "1h 12m", scene: "spectrum", synopsis: "The final days of a hobbyist who refuses to disconnect his 56k line.", cast: ["Documentary"], hue: 30, row: "Trending now" },
  { id: "s3", title: "Neon Harbor", genre: "Thriller", year: 2026, runtime: "2h 02m", scene: "city", synopsis: "A courier delivers one package across a city that has no street names.", cast: ["Kai Moreno", "Lena Ito"], hue: 320, row: "Trending now" },
  { id: "s4", title: "Quiet Machines", genre: "Drama", year: 2024, runtime: "1h 37m", scene: "waves", synopsis: "An engineer and her assistant spend a winter in a lighthouse.", cast: ["Ada Okafor", "Atlas (voice)"], hue: 190, row: "Because you watched Sci-fi" },
  { id: "s5", title: "Glass City", genre: "Animation", year: 2026, runtime: "1h 25m", scene: "plasma", synopsis: "A city made entirely of windows. A child draws a door on one.", cast: ["Yuki Park", "Tomás Gil"], hue: 280, row: "Because you watched Sci-fi" },
  { id: "s6", title: "Sunset Protocol", genre: "Road movie", year: 2023, runtime: "1h 58m", scene: "sunset", synopsis: "Two strangers drive west, following directions from a very polite voice.", cast: ["Zoe Hart", "Sam Rowe"], hue: 20, row: "Because you watched Sci-fi" },
  { id: "s7", title: "Bounce", genre: "Family", year: 2025, runtime: "1h 20m", scene: "bounce", synopsis: "A very small logo. A very big screen. The most patient adventure ever filmed.", cast: ["Ensemble"], hue: 150, row: "Family" },
];

/* ---------------- 2026: Atlas knowledge base ---------------- */
export interface Kb { keys: string[]; answer: string; secret?: string }
export const ATLAS_SUGGESTIONS = ["What was the internet like in 1995?", "How did Web 2.0 change things?", "What made 2015 the social era?", "What happened to dial-up?", "Tell me about search engines", "What are you?"];
export const KB: Kb[] = [
  { keys: ["answer", "life", "universe", "everything", "meaning of life", "42"], answer: "**42.** Deep Thought needed 7.5 million years to compute it, and I managed in about a second. The harder part is working out what the question was.", secret: "ai-secret" },
  { keys: ["1995"], answer: "In **1995** the web was a few hundred thousand pages. You connected over a phone line, waited for the modem handshake and browsed with a single window. Homepages were handmade, with visitor counters and 'under construction' signs. The best content was often the weirdest." },
  { keys: ["2005", "web 2.0", "blog", "forum", "profile"], answer: "**2005** was the Web 2.0 boom: blogs, forums, personalised profiles and the first viral videos. For the first time ordinary people published, not just read. Broadband made video possible, though at 240p." },
  { keys: ["2015", "social", "feed", "photo", "flat"], answer: "**2015** was the social internet. Phones overtook desktops, feeds replaced homepages, photos replaced text and interfaces went flat. Likes became the currency of attention." },
  { keys: ["2026", "now", "today", "present"], answer: "**2026** is about assistance: interfaces that answer instead of list, and pages that open before you ask. The window is still there, but you spend less time arranging it." },
  { keys: ["dial", "modem", "56k", "handshake"], answer: "Dial-up used your phone line, so connecting meant **nobody could call you**. That screech was two modems agreeing on a speed. Top speed was 56 kbps: a modern photo would take about a minute to arrive." },
  { keys: ["search", "google", "directory", "find"], answer: "Early on we used **directories**: humans sorted websites into categories. Then search engines ranked pages by links. Now assistants like me summarise the answer. Each step traded browsing for speed." },
  { keys: ["stream", "video", "youtube", "tv"], answer: "Video went from a postage-stamp, 240p clip that buffered in 2005, to feeds of vertical short-form in 2015, to instant high-quality streaming today. The bandwidth stopped being the story." },
  { keys: ["who", "what are you", "your name", "atlas"], answer: "I'm **Atlas**, a small local assistant living inside this time machine. I don't connect to anything. I'm a handful of hand-written answers about internet history, so please be gentle." },
  { keys: ["hello", "hi", "hey"], answer: "Hello! Ask me about any era (1995, 2005, 2015, 2026), dial-up, search engines, streaming or how the internet changed." },
  { keys: ["help", "what can"], answer: "Try: **What was the internet like in 1995?**, **How did Web 2.0 change things?**, **What happened to dial-up?** or **Tell me about search engines**. There is also at least one question I answer in an unusually specific way." },
  { keys: ["easter", "secret", "hidden"], answer: "I can't give away hidden things. But the Digital Archive keeps a hint for each one you haven't found yet." },
];
export const ATLAS_FALLBACK = "I only know a small set of things about internet history. Try asking about **1995, 2005, 2015, 2026, dial-up, search, streaming**, or tap one of the suggestions.";

/* ---------------- Guestbook seeds ---------------- */
export const GUESTS = [
  { name: "WebWizard", msg: "Cool page!! Check out my site too :)", from: "Ohio" },
  { name: "Sandy", msg: "Love the garden graphics. How did you do the flashy thing?", from: "California" },
  { name: "Mr. Cool", msg: "This page ROCKS. Please add a MIDI.", from: "Canada" },
  { name: "Anon", msg: "Visitor #1337 was here.", from: "?" },
];
