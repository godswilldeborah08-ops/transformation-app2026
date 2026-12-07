export interface BibleChapterSample {
  book: string;
  chapter: number;
  verses: { number: number; text: string }[];
}

export const SAMPLE_BIBLE_CHAPTERS: BibleChapterSample[] = [
  {
    book: 'Genesis',
    chapter: 1,
    verses: [
      { number: 1, text: 'In the beginning God created the heaven and the earth.' },
      { number: 2, text: 'And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.' },
      { number: 3, text: 'And God said, Let there be light: and there was light.' },
      { number: 4, text: 'And God saw the light, that it was good: and God divided the light from the darkness.' },
      { number: 5, text: 'And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.' },
    ],
  },
  {
    book: 'Psalms',
    chapter: 23,
    verses: [
      { number: 1, text: 'The LORD is my shepherd; I shall not want.' },
      { number: 2, text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.' },
      { number: 3, text: 'He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.' },
      { number: 4, text: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.' },
      { number: 5, text: 'Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.' },
      { number: 6, text: 'Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever.' },
    ],
  },
  {
    book: 'Proverbs',
    chapter: 3,
    verses: [
      { number: 5, text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.' },
      { number: 6, text: 'In all thy ways acknowledge him, and he shall direct thy paths.' },
      { number: 7, text: 'Be not wise in thine own eyes: fear the LORD, and depart from evil.' },
      { number: 13, text: 'Happy is the man that findeth wisdom, and the man that getteth understanding.' },
    ],
  },
  {
    book: 'Matthew',
    chapter: 5,
    verses: [
      { number: 3, text: 'Blessed are the poor in spirit: for theirs is the kingdom of heaven.' },
      { number: 6, text: 'Blessed are they which do hunger and thirst after righteousness: for they shall be filled.' },
      { number: 14, text: 'Ye are the light of the world. A city that is set on an hill cannot be hid.' },
      { number: 16, text: 'Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.' },
    ],
  },
  {
    book: 'John',
    chapter: 15,
    verses: [
      { number: 4, text: 'Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me.' },
      { number: 5, text: 'I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.' },
      { number: 7, text: 'If ye abide in me, and my words abide in you, ye shall ask what ye will, and it shall be done unto you.' },
    ],
  },
  {
    book: 'Romans',
    chapter: 12,
    verses: [
      { number: 1, text: 'I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice, holy, acceptable unto God, which is your reasonable service.' },
      { number: 2, text: 'And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.' },
    ],
  },
  {
    book: 'Philippians',
    chapter: 4,
    verses: [
      { number: 6, text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.' },
      { number: 7, text: 'And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.' },
      { number: 8, text: 'Finally, brethren, whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; if there be any virtue, and if there be any praise, think on these things.' },
    ],
  },
];

export const CONFESSION_COLLECTIONS = [
  {
    theme: 'Purpose & Renewal',
    items: [
      'My mind is continually renewed with clarity, wisdom, and disciplined focus.',
      'I walk intentionally in my calling, stewarding my time and gifts with diligence.',
    ],
  },
  {
    theme: 'Peace & Resilience',
    items: [
      'The peace of God guards my heart and mind against anxiety and distraction.',
      'I approach every responsibility today with calm strength and discernment.',
    ],
  },
  {
    theme: 'Wisdom & Growth',
    items: [
      'I grow daily in understanding, integrity, and fruitful service to others.',
      'My steps are ordered, and my work produces lasting value.',
    ],
  },
];
