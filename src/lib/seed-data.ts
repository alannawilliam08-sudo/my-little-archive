import type {
  AboutSnapshot,
  BucketListItem,
  FavoriteItem,
  JournalEntry,
  LetterItem,
  MemoryItem,
  VisionItem,
  YearEntry,
  YearSong,
} from "@/types/archive";

export const SEED_JOURNALS: JournalEntry[] = [
  {
    id: "jrn-2026-12-30",
    title: "Slow morning fog & the sound of pine trees in Đà Lạt",
    content:
      "Woke up before six without an alarm. The air on the wooden balcony felt crisp enough to see my breath, and a pale ribbon of mist drifted right between the pine ridges.\n\n> \"Sometimes the quietest mornings hold the clearest answers.\"\n\nMade a small pot of drip coffee (cà phê phin) and sat without opening my phone for nearly an hour. It struck me how rare it feels to let a morning simply unfold instead of racing ahead to the afternoon. I want to carry this unhurried rhythm into the new year.",
    prompt: "What is something you wish you could remember forever?",
    entry_date: "2026-12-30",
    tags: ["Travel", "Happiness", "Thoughts"],
    media: [
      {
        id: "m-jrn-1",
        url: "/demo-memories/dalat-morning.svg",
        type: "image",
        caption: "First warm cup overlooking the pine valley",
      },
    ],
    is_draft: false,
    created_at: "2026-12-30T07:20:00Z",
    updated_at: "2026-12-30T07:45:00Z",
  },
  {
    id: "jrn-2026-12-22",
    title: "Half-written thoughts by the desk lamp",
    content:
      "It rained softly again tonight. I pulled out the stack of old postcards from the bottom drawer and noticed how much softer my handwriting has become over the last two years.\n\nStill thinking about what I want to write in my 2026 letter to myself—will come back to finish this page tomorrow evening with jasmine tea.",
    prompt: "What did you learn about yourself?",
    entry_date: "2026-12-22",
    tags: ["Thoughts"],
    media: [],
    is_draft: true,
    created_at: "2026-12-22T22:10:00Z",
    updated_at: "2026-12-22T22:24:00Z",
  },
  {
    id: "jrn-2026-12-14",
    title: "Sunday dinner at Mom's kitchen table",
    content:
      "We ate canh chua, braised claypot fish, and talked long after the bowls were empty. My little sister played her new acoustic playlist from the living room while Dad poured another round of lotus tea.\n\n**Little details I don't want to lose:**\n- The smell of toasted garlic and herbs from the hallway\n- Everyone laughing at old childhood photos on the shelf\n- How warm the yellow kitchen light felt against the December chill",
    prompt: "What made you smile today?",
    entry_date: "2026-12-14",
    tags: ["Family", "Happiness"],
    media: [
      {
        id: "m-jrn-2",
        url: "/demo-memories/family-dinner.svg",
        type: "image",
        caption: "Still warm around the table after 8 PM",
      },
    ],
    is_draft: false,
    created_at: "2026-12-14T21:05:00Z",
    updated_at: "2026-12-14T21:30:00Z",
  },
  {
    id: "jrn-2026-11-19",
    title: "Finishing my capstone presentation without rushing",
    content:
      "For the first time in a long while, I slept seven hours the night before a big presentation. Walking across campus with headphones off, listening to bicycles and fallen leaves, I realized confidence isn't loud—it's just trusting the work you quietly put in.",
    prompt: null,
    entry_date: "2026-11-19",
    tags: ["School", "Thoughts"],
    media: [],
    is_draft: false,
    created_at: "2026-11-19T18:40:00Z",
    updated_at: "2026-11-19T19:02:00Z",
  },
  {
    id: "jrn-2026-10-08",
    title: "Chiều thu phố Phan Đình Phùng",
    content:
      "Nắng tháng Mười đổ xiên qua hàng sấu già, để lại từng vệt sáng ấm áp trên mảng tường vàng cũ kỹ. Mình đi bộ chậm hơn thường ngày, mua một gói cốm non bọc lá sen rồi ngồi ở ghế đá nhìn người qua lại.\n\nCó những buổi chiều không cần sự kiện gì lớn lao, chỉ cần gió mát và lòng mình đủ yên để nhận ra mọi thứ đang rất đẹp.",
    prompt: "What made you smile today?",
    entry_date: "2026-10-08",
    tags: ["Travel", "Happiness", "Autumn"],
    media: [],
    is_draft: false,
    created_at: "2026-10-08T17:15:00Z",
    updated_at: "2026-10-08T17:38:00Z",
  },
  {
    id: "jrn-2026-01-01",
    title: "First cup of jasmine tea on New Year's morning",
    content:
      "Opened the curtains to soft January sunlight and wrote down three quiet words for 2026: Growth, Stillness, Courage. No loud resolutions—just a promise to notice the ordinary mornings and call home more often.",
    prompt: "What is something you wish you could remember forever?",
    entry_date: "2026-01-01",
    tags: ["Thoughts", "Happiness"],
    media: [
      {
        id: "m-jrn-2026-nyd",
        url: "/demo-memories/night-desk.svg",
        type: "image",
        caption: "Morning pages on January 1st",
      },
    ],
    is_draft: false,
    created_at: "2026-01-01T08:15:00Z",
    updated_at: "2026-01-01T08:40:00Z",
  },
];

export const SEED_MEMORIES: MemoryItem[] = [
  {
    id: "mem-dalat-01",
    caption: "Misty coffee morning in Đà Lạt",
    story:
      "We stayed at a tiny wooden homestay tucked behind pine trees. Nobody spoke for the first twenty minutes—just birdsong, kettle steam, and golden fog lifting slowly over the valley. I felt completely at home in my own skin.",
    memory_date: "2026-12-30",
    photos: [
      {
        id: "p-dalat-1",
        url: "/demo-memories/dalat-morning.svg",
        caption: "Balcony coffee at 6:15 AM",
      },
      {
        id: "p-dalat-2",
        url: "/demo-memories/rainy-window.svg",
        caption: "Afternoon mist rolling past the wooden window",
      },
    ],
    people: ["Minh", "Linh"],
    location_name: "Đà Lạt, Lâm Đồng",
    latitude: 11.9404,
    longitude: 108.4583,
    is_featured: true,
    created_at: "2026-12-30T08:00:00Z",
    updated_at: "2026-12-30T08:00:00Z",
  },
  {
    id: "mem-dinner-02",
    caption: "Warm candles & Mom's Sunday table",
    story:
      "No special occasion—just everyone finally in the same city on the same weekend. We lingered around the claypot dishes and laughed until our cheeks hurt. Remembering how lucky I am to have a table like this to come back to.",
    memory_date: "2026-12-14",
    photos: [
      {
        id: "p-dinner-1",
        url: "/demo-memories/family-dinner.svg",
        caption: "Before we cleared the bowls",
      },
    ],
    people: ["Mẹ", "Ba", "Bé An"],
    location_name: "Home Kitchen, Sài Gòn",
    latitude: 10.7769,
    longitude: 106.7009,
    is_featured: false,
    created_at: "2026-12-14T20:30:00Z",
    updated_at: "2026-12-14T20:30:00Z",
  },
  {
    id: "mem-hanoi-03",
    caption: "Golden October leaves & green shutters",
    story:
      "Walked three kilometers with warm green rice flakes in my coat pocket. The afternoon light against the yellow plaster wall looked like a film still from another decade.",
    memory_date: "2026-10-08",
    photos: [
      {
        id: "p-hanoi-1",
        url: "/demo-memories/hanoi-autumn.svg",
        caption: "Phan Đình Phùng in soft afternoon light",
      },
    ],
    people: ["Tú"],
    location_name: "Phố Phan Đình Phùng, Hà Nội",
    latitude: 21.0411,
    longitude: 105.8412,
    is_featured: false,
    created_at: "2026-10-08T16:45:00Z",
    updated_at: "2026-10-08T16:45:00Z",
  },
  {
    id: "mem-bike-04",
    caption: "Bicycles by the sunset promenade",
    story:
      "Rented two wobbly vintage bicycles and rode until the sky turned peach and sage. Put a small bunch of roadside wildflowers in the front basket and watched the tide calm down.",
    memory_date: "2026-07-19",
    photos: [
      {
        id: "p-bike-1",
        url: "/demo-memories/golden-bike.svg",
        caption: "Last light over the sea wall",
      },
    ],
    people: ["Huy", "Vy"],
    location_name: "Bãi Sau, Vũng Tàu",
    latitude: 10.346,
    longitude: 107.0843,
    is_featured: false,
    created_at: "2026-07-19T18:10:00Z",
    updated_at: "2026-07-19T18:10:00Z",
  },
  {
    id: "mem-rain-05",
    caption: "Rainy afternoon by the garden window",
    story:
      "An unexpected June downpour cancelled all my plans, and it turned into the best afternoon of the month. Read sixty pages by the open sill while listening to raindrops hit the banana leaves.",
    memory_date: "2026-06-05",
    photos: [
      {
        id: "p-rain-1",
        url: "/demo-memories/rainy-window.svg",
        caption: "Dry notebook, wet garden outside",
      },
    ],
    people: ["Just me"],
    location_name: "Reading Nook",
    latitude: null,
    longitude: null,
    is_featured: false,
    created_at: "2026-06-05T15:20:00Z",
    updated_at: "2026-06-05T15:20:00Z",
  },
  {
    id: "mem-desk-06",
    caption: "Midnight lamp & a fresh blank notebook",
    story:
      "Opened a brand-new cream notebook after midnight on New Year's Eve. Promised myself not to track streaks or force daily entries—only to write honestly whenever something feels worth keeping.",
    memory_date: "2025-12-31",
    photos: [
      {
        id: "p-desk-1",
        url: "/demo-memories/night-desk.svg",
        caption: "Quiet desk before midnight",
      },
    ],
    people: ["Just me"],
    location_name: "My Desk",
    latitude: null,
    longitude: null,
    is_featured: false,
    created_at: "2025-12-31T23:45:00Z",
    updated_at: "2025-12-31T23:45:00Z",
  },
  {
    id: "mem-hoian-07",
    caption: "Lantern glow & morning tea in Hội An",
    story:
      "Spent the very first day of 2025 wandering quiet yellow alleys in Hội An before the shops opened. The river smelled like rain and sweet cinnamon, and every lantern looked softer in the dawn mist.",
    memory_date: "2025-01-01",
    photos: [
      {
        id: "p-hoian-1",
        url: "/demo-memories/hoian-lanterns.svg",
        caption: "Warm silk lanterns glowing along Hoài River",
      },
    ],
    people: ["Minh", "Tú"],
    location_name: "Phố cổ Hội An, Quảng Nam",
    latitude: 15.8801,
    longitude: 108.338,
    is_featured: false,
    created_at: "2025-01-01T09:10:00Z",
    updated_at: "2025-01-01T09:10:00Z",
  },
];

export const SEED_YEARS: YearEntry[] = [
  {
    id: "yr-2026",
    year: 2026,
    three_words: ["Growth", "Stillness", "Courage"],
    reflections: {
      biggest_achievements:
        "Completed my capstone project with calm focus, learned to protect quiet Sunday mornings, and built a gentler daily rhythm without chasing perfection.",
      best_memories:
        "Early morning drip coffee in the Đà Lạt pine mist, cycling along the Vũng Tàu coast at golden hour, and long candlelit Sunday dinners back at Mom's kitchen table.",
      hardest_challenges:
        "Navigating the uncertainty of spring when several plans shifted at once. Learning to sit with unanswered questions instead of panicking for immediate certainty.",
      how_i_changed:
        "I stopped measuring my worth by how full my calendar looked. I listen more carefully now, say no with kindness, and let small joyful moments be enough.",
      lessons_learned:
        "1. Rest is part of the work, not a reward after exhaustion.\n2. Small honest check-ins keep friendships warm across any distance.\n3. You rarely regret slowing down to notice the light.",
    },
    people_who_mattered: ["Mẹ & Ba", "Bé An", "Minh", "Linh", "Tú", "Huy"],
    letter_to_past_self:
      "You walked into this year carrying a quiet knot of worry about whether you were moving fast enough. I wish I could sit beside you in January with a cup of warm tea and tell you that the detours turned out to be the very places where you found your footing.\n\nThank you for staying curious even when things felt foggy, for calling home on ordinary evenings, and for writing down the small things before they faded. You did better than you knew.",
    curated_memory_ids: ["mem-dalat-01", "mem-dinner-02", "mem-hanoi-03", "mem-bike-04"],
    direct_photos: [],
    created_at: "2026-01-01T09:00:00Z",
    updated_at: "2026-12-30T10:00:00Z",
  },
  {
    id: "yr-2025",
    year: 2025,
    three_words: ["Curiosity", "Roots", "Patience"],
    reflections: {
      biggest_achievements:
        "Moved into a sunlit room of my own, cooked three times a week from scratch, and read twenty-four books purely for joy.",
      best_memories:
        "Rainy June afternoons reading by the window, late-night street noodle bowls after exams, and opening a fresh notebook on December 31st.",
      hardest_challenges:
        "Feeling stretched thin between studies and wanting to be everywhere at once. Saying goodbye to a chapter of friendships that naturally grew in different directions.",
      how_i_changed:
        "Became much more comfortable enjoying my own company—going to cafés, museums, and walks alone felt peaceful rather than lonely.",
      lessons_learned:
        "1. A quiet room and warm light solve half of a stressful evening.\n2. Consistency grows from kindness, never guilt.\n3. Keep photos of ordinary places, not only landmarks.",
    },
    people_who_mattered: ["Mẹ & Ba", "Minh", "Vy", "Cô Lan"],
    letter_to_past_self:
      "Thank you for planting quiet roots this year. Even on the nights when everything felt small and repetitive, you were building a life that truly feels like yours.",
    curated_memory_ids: ["mem-rain-05", "mem-desk-06"],
    direct_photos: [],
    created_at: "2025-01-02T10:00:00Z",
    updated_at: "2025-12-31T23:50:00Z",
  },
  {
    id: "yr-2024",
    year: 2024,
    three_words: ["Beginnings", "Wonder", "Kindness"],
    reflections: {
      biggest_achievements:
        "Took my first solo train trip, started keeping a physical keepsake box of ticket stubs, and found my love for analog photography.",
      best_memories:
        "Watching sunrise from a train window with warm iced milk coffee and discovering the tiny used bookshop down the alley.",
      hardest_challenges:
        "Adjusting to a faster city pace while trying not to lose my gentle curiosity.",
      how_i_changed:
        "Started paying attention to textures, seasons, and the stories behind people's quiet gestures.",
      lessons_learned:
        "1. Write things down the night they happen—memory fades faster than we think.\n2. Kindness to strangers always comes back softly.",
    },
    people_who_mattered: ["Gia đình", "Tú", "Huy"],
    letter_to_past_self:
      "Look at you, wide-eyed and brave enough to begin from scratch. Keep that wonder close—it will carry you further than any rigid plan ever could.",
    curated_memory_ids: ["mem-desk-06"],
    direct_photos: [],
    created_at: "2024-01-05T10:00:00Z",
    updated_at: "2024-12-28T20:00:00Z",
  },
];


// -----------------------------------------------------------------------------
// Phase 2: Self-Discovery Soulful Bilingual Seed Data
// -----------------------------------------------------------------------------

export const SEED_VISION_ITEMS: VisionItem[] = [
  // 2027 Vision Board (Current / Upcoming Year)
  {
    id: "vis-2027-01",
    year: 2027,
    type: "image",
    title: null,
    content: "Slow highland mornings — a quiet week in Đà Lạt with only a notebook & film camera",
    image_url: "/demo-memories/dalat-morning.svg",
    deadline: "2027-08-01",
    is_realized: false,
    realized_note: null,
    created_at: "2027-01-01T08:00:00Z",
  },
  {
    id: "vis-2027-02",
    year: 2027,
    type: "quote",
    title: null,
    content:
      "“Đi thật chậm để kịp nghe lòng mình lên tiếng, và giữ lại những điều dịu dàng nhất.”\n— Walk slowly enough to hear your own heart speak.",
    image_url: null,
    deadline: null,
    is_realized: false,
    realized_note: null,
    created_at: "2027-01-01T08:05:00Z",
  },
  {
    id: "vis-2027-03",
    year: 2027,
    type: "goal",
    title: "Cook a full Sunday family meal from scratch",
    content:
      "Learn Mẹ's braised claypot fish recipe by heart and invite everyone over without rushing.",
    image_url: null,
    deadline: "2027-05-15",
    is_realized: false,
    realized_note: null,
    created_at: "2027-01-01T08:10:00Z",
  },
  {
    id: "vis-2027-04",
    year: 2027,
    type: "image",
    title: null,
    content: "Read by the rainy window every Sunday afternoon without checking notifications",
    image_url: "/demo-memories/rainy-window.svg",
    deadline: null,
    is_realized: false,
    realized_note: null,
    created_at: "2027-01-01T08:15:00Z",
  },
  {
    id: "vis-2027-05",
    year: 2027,
    type: "goal",
    title: "Learn watercolor sketching & finish one travel sketchbook",
    content:
      "Not to draw perfectly—just to sit on park benches and notice light, rooftops, and trees.",
    image_url: null,
    deadline: "2027-11-30",
    is_realized: false,
    realized_note: null,
    created_at: "2027-01-01T08:20:00Z",
  },

  // 2026 Vision Board (Mostly Realized — great for Compare Years!)
  {
    id: "vis-2026-01",
    year: 2026,
    type: "image",
    title: null,
    content: "Coastal golden-hour bicycle ride with wildflowers in the basket",
    image_url: "/demo-memories/golden-bike.svg",
    deadline: "2026-08-30",
    is_realized: true,
    realized_note:
      "Happened in July along Bãi Sau, Vũng Tàu with Huy and Vy—the sky turned peach right as we parked by the sea wall.",
    created_at: "2026-01-03T09:00:00Z",
  },
  {
    id: "vis-2026-02",
    year: 2026,
    type: "goal",
    title: "Finish my capstone project with calm, rested mornings",
    content:
      "No all-nighters. Protect sleep and trust steady, gentle progress.",
    image_url: null,
    deadline: "2026-11-20",
    is_realized: true,
    realized_note:
      "Slept seven full hours the night before presenting in November—felt lighter and prouder than ever.",
    created_at: "2026-01-05T10:00:00Z",
  },
  {
    id: "vis-2026-03",
    year: 2026,
    type: "quote",
    title: null,
    content:
      "“You do not have to earn rest. A quiet morning is already a complete gift.”",
    image_url: null,
    deadline: null,
    is_realized: true,
    realized_note:
      "Truly lived this during our misty December mornings in Đà Lạt.",
    created_at: "2026-01-06T10:00:00Z",
  },
  {
    id: "vis-2026-04",
    year: 2026,
    type: "image",
    title: null,
    content: "Walk under Hanoi's autumn leaves with warm cốm non",
    image_url: "/demo-memories/hanoi-autumn.svg",
    deadline: "2026-10-31",
    is_realized: true,
    realized_note:
      "October 8 on Phan Đình Phùng street—one of the warmest afternoons of the whole year.",
    created_at: "2026-01-10T10:00:00Z",
  },

  // 2025 Vision Board
  {
    id: "vis-2025-01",
    year: 2025,
    type: "image",
    title: null,
    content: "Create a cozy late-night desk corner with warm brass lamp light",
    image_url: "/demo-memories/night-desk.svg",
    deadline: "2025-06-01",
    is_realized: true,
    realized_note:
      "Found a vintage sage-shaded lamp at a flea market and made it my favorite sanctuary.",
    created_at: "2025-01-04T09:00:00Z",
  },
  {
    id: "vis-2025-02",
    year: 2025,
    type: "goal",
    title: "Read 24 books purely for curiosity & joy",
    content: "Let go of books that feel like chores; savor essays, poetry, and quiet novels.",
    image_url: null,
    deadline: "2025-12-31",
    is_realized: true,
    realized_note: "Finished book #24 on a rainy afternoon in late December.",
    created_at: "2025-01-04T09:15:00Z",
  },
];

export const SEED_LETTERS: LetterItem[] = [
  {
    id: "ltr-2027-yearend",
    title: "To Myself at the End of 2027",
    recipient_type: "future_self",
    content:
      "Dear Future Me,\n\nI am writing this on the quiet morning of January 1st with jasmine tea beside the keyboard. Right now, I don't know which paths opened up or which plans gently changed shape—and that's okay.\n\nI hope you still protected your slow Sunday mornings, still took photos of ordinary light on walls, and remembered to call home just to hear everyone's voices. Whatever unfolded this year, I am proud of how gently you carried yourself through it.",
    written_date: "2027-01-01",
    unlock_date: "2027-12-31",
    is_opened: false,
    created_at: "2027-01-01T07:30:00Z",
  },
  {
    id: "ltr-2027-birthday",
    title: "Mở vào ngày sinh nhật năm 2027",
    recipient_type: "birthday",
    content:
      "Chúc mừng sinh nhật cậu của một tuổi mới thật dịu dàng.\n\nMong rằng hôm nay cậu đã tự thưởng cho mình một chiếc bánh nhỏ, một buổi chiều không vội vã, và biết ơn chính mình vì đã đi qua biết bao mùa nắng mưa mà vẫn giữ được trái tim ấm áp.",
    written_date: "2026-10-15",
    unlock_date: "2027-10-15",
    is_opened: false,
    created_at: "2026-10-15T21:00:00Z",
  },
  {
    id: "ltr-2026-unlocked",
    title: "A Time Capsule from New Year's Eve 2025",
    recipient_type: "year_end",
    content:
      "Dear Me in a Year,\n\nIt's almost midnight on December 31, 2025. My desk lamp is casting a warm amber circle over a brand-new cream notebook, and the street outside is finally quiet.\n\nRight now, you're a little nervous about your capstone project and wondering whether you'll ever feel truly settled in your own rhythm. If you're reading this now, you already made it across the entire year! Take a moment to look at your 2026 Dream Board—even if only half of it came true, I hope you're smiling at how much softer and braver you've become.\n\nWith love from a year ago,\nYourself",
    written_date: "2025-12-31",
    unlock_date: "2026-12-31",
    is_opened: false,
    created_at: "2025-12-31T23:30:00Z",
  },
  {
    id: "ltr-past-self",
    title: "Gửi chính mình của những ngày chênh vênh",
    recipient_type: "past_self",
    content:
      "Cậu thân mến,\n\nCảm ơn cậu vì những buổi tối ngồi một mình bên cửa sổ mưa nhưng vẫn không bỏ cuộc, vẫn kiên nhẫn viết tiếp từng trang nhật ký nhỏ. Những điều từng làm cậu lo lắng đến mất ngủ hóa ra lại dạy cậu cách lắng nghe bản thân sâu sắc hơn.\n\nBây giờ mọi thứ đã yên hơn rất nhiều rồi. Cậu có thể thở phào nhẹ nhõm được rồi nhé.",
    written_date: "2026-11-22",
    unlock_date: "2026-11-22",
    is_opened: true,
    created_at: "2026-11-22T20:15:00Z",
  },
];

export const SEED_ABOUT_SNAPSHOTS: AboutSnapshot[] = [
  {
    id: "abt-current",
    year: null,
    personality_values:
      "Warm introvert who recharges in quiet sunlit rooms and deep one-on-one conversations. I value honesty, gentleness, curiosity, and keeping promises to myself as carefully as I keep them to others.",
    interests_hobbies:
      "Analog & instant photography, brewing slow drip coffee (cà phê phin), collecting old postcards, rainy-day reading, watercolor sketching, and long evening walks without headphones.",
    beliefs:
      "Ordinary days deserve to be remembered just as lovingly as milestones. Growth doesn't have to look loud or hurried—most meaningful shifts happen quietly.",
    want_to_learn:
      "Loose watercolor landscapes, cooking Mẹ's family recipes without measuring cups, conversational Japanese, and playing gentle fingerstyle guitar.",
    strengths_weaknesses:
      "Strengths: Empathetic listener, notices subtle visual details, steady under calm preparation.\nGrowing edges: Sometimes overthinks before starting, and still learning not to apologize for needing quiet rest.",
    changing_perspectives:
      "I used to equate a packed schedule with a meaningful life. Lately I'm realizing that spaciousness, lingering at the dinner table, and unhurried curiosity matter far more.",
    updated_at: "2027-01-01T08:45:00Z",
  },
  {
    id: "abt-2026",
    year: 2026,
    personality_values:
      "Learning to balance ambition with stillness. Valuing kindness, authentic friendships, and showing up consistently without burning out.",
    interests_hobbies:
      "Journaling by desk lamp, weekend coffee shops, film photography in Đà Lạt and Hà Nội, indie acoustic playlists, and cooking simple soups.",
    beliefs:
      "Rest is part of the work. Small check-ins keep the people you love close across any distance.",
    want_to_learn:
      "How to present ideas calmly, basic analog film development, and baking sourdough bread.",
    strengths_weaknesses:
      "Strengths: Thoughtful planner, deeply loyal friend, patient problem solver.\nGrowing edges: Saying yes too quickly out of habit, worrying about uncertain timelines.",
    changing_perspectives:
      "Started seeing detours and quiet seasons as roots growing underground rather than wasted time.",
    updated_at: "2026-12-30T19:00:00Z",
  },
  {
    id: "abt-2025",
    year: 2025,
    personality_values:
      "Curious, independent, still discovering what feels truly mine versus what I borrowed from expectations around me.",
    interests_hobbies:
      "Reading fiction late at night, solo museum visits, collecting café receipts and train tickets in a shoebox.",
    beliefs:
      "Enjoying your own company is one of the best superpowers you can build.",
    want_to_learn:
      "Cooking beyond five comfort dishes, organizing personal photos thoughtfully, and speaking up more clearly.",
    strengths_weaknesses:
      "Strengths: Adaptable, observant, quick to find beauty in small places.\nGrowing edges: Trying to be everywhere at once and comparing timelines with peers.",
    changing_perspectives:
      "Realized that outgrowing certain routines or circles doesn't erase the warmth of what they meant.",
    updated_at: "2025-12-31T22:00:00Z",
  },
];


// -----------------------------------------------------------------------------
// Phase 3: Memory Experience Seed Data (Songs, Favorites, Bucket List)
// -----------------------------------------------------------------------------

export const SEED_YEAR_SONGS: YearSong[] = [
  {
    id: "song-2026-01",
    year: 2026,
    title: "Tháng Tư Là Lời Nói Dối Của Em",
    artist: "Hà Anh Tuấn",
    note: "Played on repeat during our early morning bus ride up the pine hills of Đà Lạt.",
    media_url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
    created_at: "2026-04-12T08:00:00Z",
  },
  {
    id: "song-2026-02",
    year: 2026,
    title: "Lạ Lùng",
    artist: "Vũ.",
    note: "The soundtrack of rainy June afternoons sitting by the open garden window.",
    media_url: "https://www.youtube.com/watch?v=F5tS5m86bOI",
    created_at: "2026-06-08T16:30:00Z",
  },
  {
    id: "song-2026-03",
    year: 2026,
    title: "Merry-Go-Round of Life",
    artist: "Joe Hisaishi",
    note: "Kept me calm and grounded while writing my final capstone chapters.",
    media_url: "https://www.youtube.com/watch?v=HMGetv40FkI",
    created_at: "2026-11-10T21:00:00Z",
  },
  {
    id: "song-2025-01",
    year: 2025,
    title: "Nàng Thơ",
    artist: "Hoàng Dũng",
    note: "Always reminds me of warm yellow streetlamps after late-night noodle bowls.",
    media_url: "https://www.youtube.com/watch?v=Zzn9-ATB9aU",
    created_at: "2025-09-14T20:00:00Z",
  },
  {
    id: "song-2025-02",
    year: 2025,
    title: "Vienna",
    artist: "Billy Joel",
    note: "A gentle reminder whenever I felt tempted to rush my twenties.",
    media_url: "https://www.youtube.com/watch?v=wccRif2DaGs",
    created_at: "2025-11-20T19:00:00Z",
  },
  {
    id: "song-2024-01",
    year: 2024,
    title: "Có Chàng Trai Viết Lên Cây",
    artist: "Phan Mạnh Quỳnh",
    note: "Listened through wired earbuds on my very first solo train trip.",
    media_url: "https://www.youtube.com/watch?v=0VC6euBtKkk",
    created_at: "2024-07-05T07:30:00Z",
  },
];

export const SEED_FAVORITES: FavoriteItem[] = [
  {
    id: "fav-book-01",
    category: "book",
    title: "Tôi Thấy Hoa Vàng Trên Cỏ Xanh",
    creator: "Nguyễn Nhật Ánh",
    note: "Feels like stepping barefoot back into a slow childhood summer afternoon.",
    created_at: "2026-05-10T10:00:00Z",
  },
  {
    id: "fav-book-02",
    category: "book",
    title: "The Little Prince",
    creator: "Antoine de Saint-Exupéry",
    note: "Every time I reread it a few years later, a completely different sentence catches my heart.",
    created_at: "2026-02-18T10:00:00Z",
  },
  {
    id: "fav-movie-01",
    category: "movie",
    title: "Perfect Days",
    creator: "Wim Wenders",
    note: "Taught me how luminous ordinary routines, cassette tapes, and dappled tree shadows can be.",
    created_at: "2026-08-21T20:00:00Z",
  },
  {
    id: "fav-movie-02",
    category: "movie",
    title: "Kiki's Delivery Service",
    creator: "Hayao Miyazaki",
    note: "My comfort film whenever creative energy runs low—warm bread, sea wind, and gentle patience.",
    created_at: "2025-11-12T20:00:00Z",
  },
  {
    id: "fav-quote-01",
    category: "quote",
    title: "“How we spend our days is, of course, how we spend our lives.”",
    creator: "Annie Dillard",
    note: "The quiet reason this entire little archive exists.",
    created_at: "2026-01-04T09:00:00Z",
  },
  {
    id: "fav-quote-02",
    category: "quote",
    title: "“Bình yên không phải là không có giông bão, mà là lòng mình vẫn ấm giữa cơn mưa.”",
    creator: "Sổ tay cá nhân",
    note: "A line I jotted down on a rainy June afternoon and never forgot.",
    created_at: "2026-06-05T16:00:00Z",
  },
];

export const SEED_BUCKET_LIST: BucketListItem[] = [
  {
    id: "bkt-01",
    title: "Take the Reunification Express train along Hải Vân Pass at sunrise",
    category: "Travel",
    is_completed: false,
    completed_date: null,
    memory_note: null,
    created_at: "2026-03-01T09:00:00Z",
  },
  {
    id: "bkt-02",
    title: "Throw a handmade ceramic mug on a pottery wheel and drink morning coffee from it",
    category: "Craft",
    is_completed: false,
    completed_date: null,
    memory_note: null,
    created_at: "2026-06-15T09:00:00Z",
  },
  {
    id: "bkt-03",
    title: "Watch autumn maple leaves fall in Kyoto with a roll of 35mm film",
    category: "Travel",
    is_completed: false,
    completed_date: null,
    memory_note: null,
    created_at: "2026-09-20T09:00:00Z",
  },
  {
    id: "bkt-04",
    title: "Wander Hội An Old Town at dawn before the lanterns turn off",
    category: "Slow Living",
    is_completed: true,
    completed_date: "2025-01-01",
    memory_note:
      "Walked down empty yellow alleys on New Year's morning with warm lotus tea—completely magical.",
    created_at: "2024-11-01T09:00:00Z",
  },
  {
    id: "bkt-05",
    title: "Spend an entire weekend in the pine hills of Đà Lạt without checking social media",
    category: "Nature",
    is_completed: true,
    completed_date: "2026-12-30",
    memory_note:
      "Heard actual wind in the pines at 6 AM with drip coffee on the wooden balcony.",
    created_at: "2025-05-10T09:00:00Z",
  },
];
