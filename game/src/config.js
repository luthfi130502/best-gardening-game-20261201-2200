// Sunpetal Acres — configuration: the numbers that shape the garden.
// Every value here is a design choice for this game alone: plot layout, the
// six original crops, the four seasons, prices, quests and pacing.

export const VIEW = { width: 1280, height: 720 };

// The garden floor: four raised beds, six plots each.
export const GARDEN = {
  beds: 4,
  plotsPerBed: 6,
  plot: 86,
  gap: 14,
  bedGap: 26,
  x: 240,
  y: 150,
};

// Growth stages every crop passes through, drawn differently each time.
export const STAGES = ['seed', 'sprout', 'budding', 'growing', 'mature'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Budding', 'Growing', 'Mature'];

// Six original crops. days: days of watering needed to mature. seasons: the
// seasons a crop likes (grows full speed); elsewhere it grows at half speed,
// and in Winter only the two hardy crops grow at all. value: coins per harvest.
export const CROPS = {
  pippea: {
    id: 'pippea', name: 'Pippea', kind: 'pea vine',
    days: 2, seasons: ['spring', 'summer'], value: 6, seedPrice: 2,
    colour: '#7ec850', flower: '#b8f28a', blurb: 'Quick and cheerful; first to fruit.',
  },
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', kind: 'golden flower',
    days: 3, seasons: ['spring', 'summer'], value: 11, seedPrice: 4,
    colour: '#f2b705', flower: '#ffd94d', blurb: 'Turns its face to the morning sun.',
  },
  emberberry: {
    id: 'emberberry', name: 'Emberberry', kind: 'berry bush',
    days: 4, seasons: ['summer', 'autumn'], value: 17, seedPrice: 6,
    colour: '#d94f3d', flower: '#ff7a5c', blurb: 'Warm red berries, sweetest in late sun.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', kind: 'pale melon',
    days: 5, seasons: ['summer'], value: 26, seedPrice: 9,
    colour: '#8fd6a0', flower: '#e8f7d0', blurb: 'Slow, heavy, worth the wait.',
  },
  cloudcarrot: {
    id: 'cloudcarrot', name: 'Cloudcarrot', kind: 'pale carrot',
    days: 3, seasons: ['autumn', 'winter'], value: 13, seedPrice: 5,
    colour: '#f2a65a', flower: '#ffe1b0', blurb: 'Sweetens after the first cold nights.',
  },
  frostturnip: {
    id: 'frostturnip', name: 'Frostturnip', kind: 'hardy turnip',
    days: 4, seasons: ['autumn', 'winter'], value: 15, seedPrice: 5,
    colour: '#c9b8f0', flower: '#e6dcff', blurb: 'Laughs at frost; the winter staple.',
  },
};
export const CROP_ORDER = ['pippea', 'sunpetal', 'emberberry', 'moonmelon', 'cloudcarrot', 'frostturnip'];

// Four seasons, ten days each. palette tints the whole garden per season.
export const SEASONS = {
  spring: { name: 'Spring', days: 10, sky: '#bfe3f2', grass: '#79c25e', soil: '#7a5230', leaf: '#5da244', icon: '🌱' },
  summer: { name: 'Summer', days: 10, sky: '#ffe9a8', grass: '#5fb84a', soil: '#8a5f36', leaf: '#3f8f33', icon: '☀️' },
  autumn: { name: 'Autumn', days: 10, sky: '#f2c98f', grass: '#a8a04a', soil: '#6e4a28', leaf: '#c97a2e', icon: '🍂' },
  winter: { name: 'Winter', days: 10, sky: '#dfe9f2', grass: '#cfe0d8', soil: '#5d4630', leaf: '#7d94a8', icon: '❄️' },
};
export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
export const DAYS_PER_YEAR = 40;

// Tools the gardener carries. The watering can is always in hand when chosen.
export const TOOLS = {
  hoe: { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till the soil' },
  seeds: { id: 'seeds', name: 'Seed Pouch', key: '2', blurb: 'Plant a seed' },
  water: { id: 'water', name: 'Watering Can', key: '3', blurb: 'Water a plot' },
  basket: { id: 'basket', name: 'Harvest Basket', key: '4', blurb: 'Pick ripe crops' },
};
export const TOOL_ORDER = ['hoe', 'seeds', 'water', 'basket'];

// A season quest: harvest enough before the season turns, earn the reward.
export const QUESTS = {
  spring: { text: 'Spring Fair: harvest 8 crops', target: 8, rewardCoins: 25, rewardSeeds: { sunpetal: 3 } },
  summer: { text: 'Summer Feast: harvest 12 crops', target: 12, rewardCoins: 40, rewardSeeds: { emberberry: 3 } },
  autumn: { text: 'Autumn Store: harvest 10 crops', target: 10, rewardCoins: 35, rewardSeeds: { cloudcarrot: 3 } },
  winter: { text: 'Winter Hearth: harvest 6 crops', target: 6, rewardCoins: 30, rewardSeeds: { frostturnip: 3 } },
};

// The year's goal: reach this many coins by the end of Winter to win the fair.
export const GOAL_COINS = 300;
export const START_COINS = 20;
export const START_SEEDS = { pippea: 6, sunpetal: 4, emberberry: 0, moonmelon: 0, cloudcarrot: 2, frostturnip: 0 };
export const CAN_CAPACITY = 12;
export const WELL_REFILL = 12;

// Weather for a day: what it does to the garden overnight.
export const WEATHER = {
  sunny: { name: 'Sunny', growth: 1, waters: false, blurb: 'Bright sun; water often.' },
  rainy: { name: 'Rainy', growth: 1, waters: true, blurb: 'Rain waters every bed.' },
  cloudy: { name: 'Cloudy', growth: 1, waters: false, blurb: 'Soft light, gentle day.' },
  breezy: { name: 'Breezy', growth: 1, waters: false, blurb: 'A kind wind; petals drift.' },
};
export const WEATHER_ORDER = ['sunny', 'rainy', 'cloudy', 'breezy'];

// Keyboard: movement, tools, day and sound.
export const KEYS = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  use: ['Space'],
  nextDay: ['KeyN'],
  nextSeed: ['KeyQ'],
  shop: ['KeyB'],
  sell: ['KeyV'],
  mute: ['KeyM'],
  help: ['KeyH'],
  pause: ['KeyP', 'Escape'],
};

// Where the interface lives on the 1280x720 canvas.
export const UI = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  calendar: { x: 330, y: 8, w: 620, h: 48 },
  seedPanel: { x: 16, y: 150, w: 0, h: 0 }, // laid out by render from GARDEN
  toolBelt: { x: 240, y: 636, w: 640, h: 68 },
  basketPanel: { x: 1000, y: 150, w: 264, h: 300 },
  questPanel: { x: 1000, y: 462, w: 264, h: 96 },
  endDayButton: { x: 1088, y: 640, w: 176, h: 56 },
  shopButton: { x: 1000, y: 566, w: 0, h: 0 },
};
