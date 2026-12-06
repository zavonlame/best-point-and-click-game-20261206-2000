// Sinta and the Dawn Ferry — story data: scenes, hotspots, dialogue, objectives.
// One clear job: everything the game says lives here, so main.js only runs it.

export const TITLE = 'Sinta and the Dawn Ferry';

export const ITEMS = {
  seed:    { name: 'Seed Jar',    blurb: "Grandmother's river-bean seeds, still warm from her pocket." },
  token:   { name: 'Brass Token', blurb: 'One ferry crossing, stamped with a heron.' },
  lantern: { name: 'Brass Lantern', blurb: 'Pak Rawa\'s dock lantern. It smells of clove oil.' },
  knife:   { name: 'Shell Knife', blurb: 'Ibu Laras\'s mother-of-pearl knife. Made for nets and chilies.' },
};

export const OBJECTIVES = {
  start:   'Cross the river before the market opens',
  jammed:  'Free the ferry winch from the tangled net',
  dark:    'Ibu Laras needs light to sort her chilies',
  knife:   'Cut the net off the winch with the shell knife',
  fare:    'Pay Pak Rawa the brass token and board',
  deliver: 'Deliver the seed jar to the floating garden',
  done:    'The seeds are planted. Dawn, delivered.',
};

export const HOTSPOTS = {
  dock: [
    { id: 'pak',     label: 'Talk · Pak Rawa',    x: 905, y: 300, w: 150, h: 235, walkX: 820 },
    { id: 'winch',   label: 'Use · Ferry Winch',  x: 640, y: 385, w: 150, h: 150, walkX: 665 },
    { id: 'lantern', label: 'Take · Brass Lantern', x: 150, y: 300, w: 105, h: 150, walkX: 285 },
    { id: 'basket',  label: 'Look · Chili Basket', x: 360, y: 440, w: 150, h: 95, walkX: 440 },
    { id: 'sign',    label: 'Read · Ferry Sign',  x: 1085, y: 250, w: 130, h: 150, walkX: 1060 },
    { id: 'market',  label: 'Go · Floating Market', x: 1180, y: 380, w: 95, h: 160, walkX: 1150 },
  ],
  market: [
    { id: 'laras',   label: 'Talk · Ibu Laras',   x: 560, y: 270, w: 190, h: 240, walkX: 520 },
    { id: 'stall',   label: 'Look · Chili Stall', x: 760, y: 400, w: 300, h: 130, walkX: 760 },
    { id: 'garden-sign', label: 'Read · Garden Sign', x: 120, y: 270, w: 150, h: 150, walkX: 300 },
    { id: 'dock',    label: 'Go · Back to Dock',  x: 10, y: 380, w: 95, h: 160, walkX: 140 },
  ],
  crossing: [
    { id: 'garden',  label: 'Use · Floating Garden', x: 880, y: 330, w: 330, h: 200, walkX: 850 },
    { id: 'pak2',    label: 'Talk · Pak Rawa',    x: 300, y: 300, w: 150, h: 235, walkX: 470 },
  ],
};

export const LINES = {
  opening: ['Pak Rawa', "Rope's jammed in a fishing net, Sinta. Free the winch, and the ferry is yours."],
  pakAskLantern: ['Pak Rawa', 'Take the lantern, by all means. Dawn is stingy with light today.'],
  pakTookLantern: ['Pak Rawa', 'I see my lantern walked off on its own. It does that. Bring it back lit, eh?'],
  pakNoKnife: ['Pak Rawa', 'My knife is at the bottom of the river, keeping the catfish company.'],
  pakFareEarly: ['Pak Rawa', 'Keep your token until the rope runs free. I am honest, not magic.'],
  pakFare: ['Pak Rawa', 'One heron token. Exact fare. Step aboard, seed-keeper.'],
  pakRemembersKind: ['Pak Rawa', 'You asked before borrowing. Your grandmother raised you right.'],
  winchLook: ['Sinta', 'The winch drum is wound tight with someone\'s fishing net. Three knots, all stubborn.'],
  winchNoKnife: ['Sinta', 'Pulling only tightens it. I need something sharp — a net knife.'],
  winchCut: ['Sinta', 'One knot at a time. Shell knife, meet fishing net.'],
  lanternTake: ['Sinta', 'Borrowing light. I will bring it back before the sun does the job.'],
  lanternGone: ['Sinta', 'Just the hook and a ring of soot where the lantern hung.'],
  basketLook: ['Sinta', 'Bird chilies, red as warning flags. Ibu Laras sorts these in the dark, somehow.'],
  signRead: ['Ferry Sign', '"DAWN FERRY — one token. No token, no crossing. No exceptions, not even for grandmothers."'],
  larasDark: ['Ibu Laras', 'Sinta! I cannot tell ripe chilies from green ones in this gloom. Lend me some light?'],
  larasToken: ['Ibu Laras', 'Keep your fare, child. I need light, not brass. Pak Rawa has a lantern, no?'],
  larasLit: ['Ibu Laras', 'Ah, clove oil and daylight in a tin! Take my shell knife — cut that net, return it after.'],
  larasKnifeBack: ['Ibu Laras', 'Knife returned, chilies sorted. You are your grandmother\'s granddaughter.'],
  stallLook: ['Sinta', 'Chilies, shallots, and a knife with a pearl handle, glinting like it wants a job.'],
  gardenSign: ['Garden Sign', '"FLOATING GARDEN — plant before sunrise, harvest before the floods."'],
  seedLook: ['Sinta', 'River-bean seeds. If they miss today\'s planting, they miss the season.'],
  tokenLook: ['Sinta', 'A heron stamped in brass. Pak Rawa bites every token. Every single one.'],
  knifeLook: ['Sinta', 'Mother-of-pearl, wickedly sharp. For nets, chilies, and emergencies.'],
  crossingLine: ['Pak Rawa', 'There it is — the floating garden. Your grandmother planted the first row, you know.'],
  deliver: ['Sinta', 'Into the river mud you go. Grow tall, little beans.'],
  ending: ['Pak Rawa', 'Planted before sunrise. The market opens, and so does the season.'],
};

export const CHOICES = {
  pak: [
    { text: '"Can I borrow your lantern?"', id: 'ask-lantern' },
    { text: '"What jammed the winch?"', id: 'ask-winch' },
    { text: '"Here is my token."', id: 'pay' },
  ],
  laras: [
    { text: '"Would a brass token help?"', id: 'offer-token' },
    { text: '"What do you need, Ibu?"', id: 'ask-need' },
    { text: '"Your chilies look fierce today."', id: 'chat' },
  ],
};

export const HINTS = [
  'Talk to Pak Rawa. He knows exactly what is wrong with his ferry.',
  'The winch needs cutting, not pulling. Who at the market owns a sharp knife?',
  'Ibu Laras cannot sort chilies in the dark. Pak Rawa\'s lantern is hanging right there.',
  'Select the shell knife in your inventory, then click the winch. Cut the three knots.',
  'The rope runs free. Pay Pak Rawa his heron token.',
  'Click the floating garden to plant the seed jar.',
];
