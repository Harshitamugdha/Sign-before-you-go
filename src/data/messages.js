// Content for the wall. Edit freely.
// topic: one of TOPICS below. font: one of FONTS.
// strokes (optional): hand-drawn signature data [[x, y, pressure], ...] per stroke, in a 400 x 160 box.

export const FONTS = ['Caveat', 'Reenie Beanie', 'Nothing You Could Do', 'La Belle Aurore'];

// What a note can be about. Colours and icons live in components/SignatureCard.jsx.
export const TOPICS = [
  { key: 'classes', label: 'Classes', tag: 'about classes', placeholder: 'The class I will miss most is…' },
  { key: 'people', label: 'People', tag: 'about the people', placeholder: 'To the people who got me through…' },
  { key: 'moments', label: 'Moments', tag: 'a moment', placeholder: 'The best moment this semester was…' },
];

const LEGACY_TOPICS = { react: 'classes', sem: 'moments' };
export const normalizeTopic = (t) => (TOPICS.some((x) => x.key === t) ? t : LEGACY_TOPICS[t] || 'moments');

// Example notes. They fill the wall until the class has signed enough real ones (see useMessages).
export const SEED_MESSAGES = [
  { id: 'seed-1', name: 'Aanya', topic: 'classes', font: 'Caveat', message: 'Building our first website in the web dev lab. Tiny pieces, reused everywhere. It finally clicked.' },
  { id: 'seed-2', name: 'Rohan', topic: 'moments', font: 'Reenie Beanie', message: 'The 2am lab sessions with cold chai and a bug nobody could find. Best worst nights of the year.' },
  { id: 'seed-3', name: 'Meher', topic: 'classes', font: 'Nothing You Could Do', message: 'Our maths prof drawing perfect circles freehand on the board. Still not over it.' },
  { id: 'seed-4', name: 'Kabir', topic: 'people', font: 'La Belle Aurore', message: 'Strangers in week one, a team by the hackathon. Thank you for carrying me through finals.' },
  { id: 'seed-5', name: 'Ishita', topic: 'classes', font: 'Caveat', message: 'DBMS looked impossible on day one and made total sense by week six. Joins are beautiful, actually.' },
  { id: 'seed-6', name: 'Dev', topic: 'moments', font: 'Reenie Beanie', message: 'Winning the fest quiz by one point. The whole row screaming. Core memory.' },
  { id: 'seed-7', name: 'Sara', topic: 'moments', font: 'Nothing You Could Do', message: 'Every viva, every deadline, every "it works on my machine". I would do it all again with you lot.' },
  { id: 'seed-8', name: 'Arjun', topic: 'people', font: 'La Belle Aurore', message: 'To whoever kept sharing notes the night before exams: you are the real topper.' },
  { id: 'seed-9', name: 'Zoya', topic: 'people', font: 'Caveat', message: 'The canteen debates about everything and nothing. Same table next sem, okay?' },
  { id: 'seed-10', name: 'Neel', topic: 'classes', font: 'Reenie Beanie', message: 'Operating systems taught me patience. Deadlocks taught me humility.' },
  { id: 'seed-11', name: 'Tara', topic: 'moments', font: 'Nothing You Could Do', message: 'Group project presentation where the laptop died and we just... winged it. Got an A.' },
  { id: 'seed-12', name: 'Vihaan', topic: 'people', font: 'La Belle Aurore', message: 'Thank you to the lab assistants who stayed late for us every single week.' },
];

export const CHAPTERS = [
  {
    no: '01',
    tag: 'week 1',
    month: 'August',
    title: 'First day, first bench',
    body: 'New faces, a new timetable and a seat we kept all semester. Nobody knew anyone’s name yet.',
    doodle: 'sun',
  },
  {
    no: '02',
    tag: 'week 5',
    month: 'September',
    title: 'The first big assignment',
    body: 'Twenty pages, three sources, one all-nighter. We hit submit at 11:58 and felt like legends.',
    doodle: 'counter',
  },
  {
    no: '03',
    tag: 'week 9',
    month: 'October',
    title: 'Notes get passed around',
    body: 'Notes, chargers, answers to question 3. We learned to share everything, especially snacks.',
    doodle: 'arrow',
  },
  {
    no: '04',
    tag: 'week 12',
    month: 'November',
    title: 'Fests, friends, group chats',
    body: 'The fest, the hackathon, the projects that turned into group chats. Strangers became the people we lean on.',
    doodle: 'heart',
  },
  {
    no: '05',
    tag: 'week 16',
    month: 'Early December',
    title: 'Exam week',
    body: 'Everything at once. Too many PDFs, not enough sleep. Somehow nobody crashed. (Mostly.)',
    doodle: 'bolt',
  },
  {
    no: '06',
    tag: 'week 18',
    month: 'December',
    title: 'The last day',
    body: 'The semester ends, the people stay. Write something they will read years from now. Sign before you go.',
    doodle: 'pen',
  },
];

export const SEM_LOVES = [
  'Late-night labs',
  'Canteen chai',
  'The fest',
  'Group projects',
  'Hackathon',
  'Library naps',
  'Viva panic',
  'Inside jokes',
  'Last-minute submissions',
  'Friends',
];
