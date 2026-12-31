import type { JournalEntry, MemoryItem, YearEntry } from "@/types/archive";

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
