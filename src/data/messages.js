// Seed messages for the wall. Edit freely: anything here shows up as a signature.
// topic: 'react' (what we liked about ReactJS) | 'sem' (what we liked about this semester)
// font: one of the handwriting fonts in FONTS below.
// strokes (optional): hand-drawn signature data [[x, y, pressure], ...] per stroke,
// in a 400 x 160 box. Visitors who sign through the form get their drawing saved here.

export const FONTS = ['Caveat', 'Reenie Beanie', 'Nothing You Could Do', 'La Belle Aurore'];

export const SEED_MESSAGES = [
  {
    id: 'seed-1',
    name: 'Aanya',
    topic: 'react',
    font: 'Caveat',
    message: 'Components clicked for me. Build a tiny piece once, use it everywhere. Felt like LEGO for websites.',
  },
  {
    id: 'seed-2',
    name: 'Rohan',
    topic: 'sem',
    font: 'Reenie Beanie',
    message: 'The 2am lab sessions with cold chai and a bug nobody could find. Best worst nights of the year.',
  },
  {
    id: 'seed-3',
    name: 'Meher',
    topic: 'react',
    font: 'Nothing You Could Do',
    message: 'useState made the UI feel alive. Change one value and the whole page just... reacts. Magic.',
  },
  {
    id: 'seed-4',
    name: 'Kabir',
    topic: 'sem',
    font: 'La Belle Aurore',
    message: 'Strangers in week one, a team by the hackathon. Thank you for carrying me through finals.',
  },
  {
    id: 'seed-5',
    name: 'Ishita',
    topic: 'react',
    font: 'Caveat',
    message: 'JSX looked so wrong on day one and so right by week four. HTML inside JavaScript? Yes please.',
  },
  {
    id: 'seed-6',
    name: 'Dev',
    topic: 'react',
    font: 'Reenie Beanie',
    message: 'Hot reload is a love language. Save, look, smile, repeat.',
  },
  {
    id: 'seed-7',
    name: 'Sara',
    topic: 'sem',
    font: 'Nothing You Could Do',
    message: 'Every viva, every deadline, every "it works on my machine". I would do it all again with you lot.',
  },
  {
    id: 'seed-8',
    name: 'Arjun',
    topic: 'react',
    font: 'La Belle Aurore',
    message: 'Props down, events up. Once that made sense, everything made sense.',
  },
  {
    id: 'seed-9',
    name: 'Zoya',
    topic: 'sem',
    font: 'Caveat',
    message: 'The canteen debates about tabs vs spaces. I still say tabs. Miss you already.',
  },
  {
    id: 'seed-10',
    name: 'Neel',
    topic: 'react',
    font: 'Reenie Beanie',
    message: 'useEffect taught me patience. And dependency arrays taught me humility.',
  },
  {
    id: 'seed-11',
    name: 'Tara',
    topic: 'sem',
    font: 'Nothing You Could Do',
    message: 'We started as git init and ended as a whole repo of memories. Merged, never deleted.',
  },
  {
    id: 'seed-12',
    name: 'Vihaan',
    topic: 'react',
    font: 'La Belle Aurore',
    message: 'The ecosystem is endless. Every week a new library, every week a new "wait, you can do THAT?"',
  },
];

export const CHAPTERS = [
  {
    no: '01',
    code: 'mount()',
    month: 'August',
    title: 'The component mounts',
    body: 'New faces, new laptops, a blank VS Code window and a blinking cursor. We typed npm create and had no idea what was coming.',
    doodle: 'sun',
  },
  {
    no: '02',
    code: 'useState()',
    month: 'September',
    title: 'Our first piece of state',
    body: 'A counter button that went up by one. We clicked it forty times. It was the coolest thing we had ever built.',
    doodle: 'counter',
  },
  {
    no: '03',
    code: 'props',
    month: 'October',
    title: 'Passing things down',
    body: 'Notes, chargers, answers to assignment 3. We learned to share data and also share snacks.',
    doodle: 'arrow',
  },
  {
    no: '04',
    code: 'useEffect(friends)',
    month: 'November',
    title: 'Side effects: friendships',
    body: 'Hackathon nights, group projects that became group chats, and a dependency array full of people we now depend on.',
    doodle: 'heart',
  },
  {
    no: '05',
    code: 're-render',
    month: 'Early December',
    title: 'Exams trigger a re-render',
    body: 'Everything updated at once. Too many renders. Somehow we did not crash. (Mostly.)',
    doodle: 'bolt',
  },
  {
    no: '06',
    code: 'unmount()',
    month: 'December',
    title: 'Cleanup function',
    body: 'Return () => { saveMemories(); }. The component unmounts, but the state lives on in all of us. Sign before you go.',
    doodle: 'pen',
  },
];

export const REACT_LOVES = [
  'Components',
  'JSX',
  'useState',
  'useEffect',
  'Props',
  'Hot Reload',
  'Virtual DOM',
  'Hooks',
  'Reusability',
  'The Ecosystem',
];
