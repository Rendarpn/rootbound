// ROOTBOUND — the 32 varieties: 12 base crops + 20 hybrids from breeding.
// Every variety is really implemented: its own grow time, price, season, rarity,
// parents (for hybrids), seed cost, and its own painterly look (leaf colours,
// fruit shape and colours) in plants.js. Names are original — nothing copied
// from a commercial game.
import { RARITY } from './config.js';

// fruit shapes understood by plants.js
// round | pumpkin | pepper | wheat | sunflower | cabbage | spike | root | melon | star | beet
const BASE = [
  { id: 'tomato', name: 'Tomato', rarity: 'COMMON', days: 3, price: 12, season: 'SUMMER', seedCost: 6,
    leaf: ['#3e7a44', '#2c5a33'], fruit: 'round', fruitColors: ['#d9382b', '#a81f16'], fruitHi: '#ff7a5c', yield: 3 },
  { id: 'carrot', name: 'Carrot', rarity: 'COMMON', days: 2, price: 8, season: 'SPRING', seedCost: 4,
    leaf: ['#4a8a3f', '#2f6b2a'], fruit: 'root', fruitColors: ['#e07b28', '#b85c14'], fruitHi: '#f6a45c', yield: 4 },
  { id: 'pumpkin', name: 'Pumpkin', rarity: 'COMMON', days: 5, price: 25, season: 'AUTUMN', seedCost: 12,
    leaf: ['#3a7a3a', '#265c2a'], fruit: 'pumpkin', fruitColors: ['#e8891f', '#b25f0e'], fruitHi: '#f7b95c', yield: 2 },
  { id: 'cabbage', name: 'Cabbage', rarity: 'COMMON', days: 4, price: 10, season: 'WINTER', seedCost: 5,
    leaf: ['#5a8a6a', '#3f6b52'], fruit: 'cabbage', fruitColors: ['#8a6fb0', '#5f4a86'], fruitHi: '#b39ddb', yield: 2 },
  { id: 'wheat', name: 'Wheat', rarity: 'COMMON', days: 2, price: 6, season: 'SUMMER', seedCost: 3,
    leaf: ['#7a9a4a', '#5c7a34'], fruit: 'wheat', fruitColors: ['#e8c25a', '#c09a2e'], fruitHi: '#f7dc8a', yield: 5 },
  { id: 'sunflower', name: 'Sunflower', rarity: 'UNCOMMON', days: 4, price: 14, season: 'SUMMER', seedCost: 8,
    leaf: ['#3f7a3d', '#2a5c2c'], fruit: 'sunflower', fruitColors: ['#f2c230', '#8a5a1a'], fruitHi: '#ffe27a', yield: 2 },
  { id: 'lavender', name: 'Lavender', rarity: 'UNCOMMON', days: 3, price: 13, season: 'SPRING', seedCost: 7,
    leaf: ['#5a7a52', '#3f5c3c'], fruit: 'spike', fruitColors: ['#9a7fd0', '#6a4fa0'], fruitHi: '#c5aef0', yield: 3 },
  { id: 'blueberry', name: 'Blueberry', rarity: 'UNCOMMON', days: 4, price: 16, season: 'SUMMER', seedCost: 9,
    leaf: ['#3a6a4a', '#28523a'], fruit: 'round', fruitColors: ['#3a5fc0', '#243a86'], fruitHi: '#7a9df0', yield: 4 },
  { id: 'honeydew', name: 'Honeydew', rarity: 'UNCOMMON', days: 5, price: 18, season: 'SUMMER', seedCost: 10,
    leaf: ['#4a8a44', '#33652f'], fruit: 'melon', fruitColors: ['#b8d98a', '#7fae52'], fruitHi: '#d8f0a8', yield: 2 },
  { id: 'moonmelon', name: 'Moonmelon', rarity: 'RARE', days: 6, price: 30, season: 'SUMMER', seedCost: 18,
    leaf: ['#4a7a8a', '#2f5c6b'], fruit: 'melon', fruitColors: ['#a8d8e8', '#5a9ab0'], fruitHi: '#d8f0f8', yield: 2 },
  { id: 'starberry', name: 'Starberry', rarity: 'RARE', days: 5, price: 28, season: 'SPRING', seedCost: 16,
    leaf: ['#4a7a52', '#33593b'], fruit: 'star', fruitColors: ['#f07aa8', '#c04a78'], fruitHi: '#ffabd0', yield: 3 },
  { id: 'emberpepper', name: 'Ember Pepper', rarity: 'RARE', days: 4, price: 26, season: 'AUTUMN', seedCost: 15,
    leaf: ['#3f7a3d', '#2a5c2c'], fruit: 'pepper', fruitColors: ['#e85a28', '#b03010'], fruitHi: '#ff8a4c', yield: 3 },
];

// [id, name, rarity, days, price, season, parentA, parentB, fruit, fruitColors, fruitHi, leaf]
const HYBRIDS = [
  ['goldencorn', 'Golden Corn', 'RARE', 4, 34, 'SUMMER', 'sunflower', 'wheat', 'wheat', ['#f2c230', '#c09a2e'], '#ffe27a', ['#7a9a4a', '#5c7a34'], 3],
  ['dragonfruit', 'Dragonfruit', 'RARE', 6, 44, 'SPRING', 'starberry', 'moonmelon', 'star', ['#f05a8a', '#a82858'], '#ff9abd', ['#4a7a52', '#33593b'], 2],
  ['rubybeet', 'Ruby Beet', 'LEGENDARY', 6, 55, 'AUTUMN', 'carrot', 'cabbage', 'beet', ['#b02040', '#701020'], '#e85a7a', ['#5a8a6a', '#3f6b52'], 3],
  ['goldenmoonmelon', 'Golden Moonmelon', 'LEGENDARY', 7, 80, 'SUMMER', 'moonmelon', 'honeydew', 'melon', ['#f2c94c', '#c09a2e'], '#ffec9a', ['#4a7a8a', '#2f5c6b'], 2],
  ['frostlettuce', 'Frost Lettuce', 'RARE', 3, 30, 'WINTER', 'cabbage', 'lavender', 'cabbage', ['#a8d8c8', '#6a9a8a'], '#d8f0e8', ['#5a8a6a', '#3f6b52'], 3],
  ['sunsetsquash', 'Sunset Squash', 'UNCOMMON', 5, 26, 'AUTUMN', 'pumpkin', 'carrot', 'pumpkin', ['#f07a28', '#c04a10'], '#ffab5c', ['#3a7a3a', '#265c2a'], 2],
  ['berrytomato', 'Berry Tomato', 'UNCOMMON', 3, 20, 'SUMMER', 'tomato', 'blueberry', 'round', ['#c03060', '#801840'], '#f07a9a', ['#3e7a44', '#2c5a33'], 4],
  ['lavenderwheat', 'Lavender Wheat', 'UNCOMMON', 3, 18, 'SPRING', 'lavender', 'wheat', 'wheat', ['#b89ad8', '#7a5aa0'], '#d8baf0', ['#5a7a52', '#3f5c3c'], 4],
  ['mooncarrot', 'Moon Carrot', 'RARE', 4, 38, 'SPRING', 'carrot', 'moonmelon', 'root', ['#a8c8f0', '#5a7ab0'], '#d8e8ff', ['#4a8a3f', '#2f6b2a'], 3],
  ['starpumpkin', 'Star Pumpkin', 'RARE', 6, 48, 'AUTUMN', 'pumpkin', 'starberry', 'pumpkin', ['#f09a28', '#c05a10'], '#ffc27a', ['#3a7a3a', '#265c2a'], 2],
  ['honeypepper', 'Honey Pepper', 'RARE', 5, 40, 'SUMMER', 'emberpepper', 'honeydew', 'pepper', ['#f0b828', '#c07a10'], '#ffdc7a', ['#3f7a3d', '#2a5c2c'], 3],
  ['goldenberry', 'Golden Berry', 'RARE', 5, 42, 'SUMMER', 'blueberry', 'sunflower', 'round', ['#e8b820', '#a87a10'], '#ffe27a', ['#3a6a4a', '#28523a'], 4],
  ['frostmelon', 'Frost Melon', 'LEGENDARY', 7, 70, 'WINTER', 'moonmelon', 'frostlettuce', 'melon', ['#b8e8f0', '#6aa8b8'], '#e8f8ff', ['#4a7a8a', '#2f5c6b'], 2],
  ['embercorn', 'Ember Corn', 'LEGENDARY', 6, 62, 'AUTUMN', 'emberpepper', 'goldencorn', 'wheat', ['#f07a20', '#c04a08'], '#ffab5c', ['#7a9a4a', '#5c7a34'], 3],
  ['royalcabbage', 'Royal Cabbage', 'RARE', 5, 36, 'WINTER', 'cabbage', 'moonmelon', 'cabbage', ['#7a9ad8', '#4a5aa8'], '#a8c8f0', ['#5a8a6a', '#3f6b52'], 2],
  ['sunpepper', 'Sun Pepper', 'UNCOMMON', 4, 24, 'SUMMER', 'sunflower', 'emberpepper', 'pepper', ['#f0a828', '#c06a10'], '#ffd27a', ['#3f7a3d', '#2a5c2c'], 3],
  ['moonberry', 'Moonberry', 'RARE', 5, 46, 'SUMMER', 'blueberry', 'moonmelon', 'round', ['#5a7ad8', '#2a3a90'], '#9ab8f0', ['#3a6a4a', '#28523a'], 4],
  ['goldenlavender', 'Golden Lavender', 'LEGENDARY', 6, 66, 'SPRING', 'lavender', 'goldencorn', 'spike', ['#d8b84a', '#a88420'], '#f0dc8a', ['#5a7a52', '#3f5c3c'], 3],
  ['starwheat', 'Star Wheat', 'UNCOMMON', 3, 19, 'SPRING', 'wheat', 'starberry', 'wheat', ['#f0a8c8', '#c06a98'], '#ffc8e0', ['#7a9a4a', '#5c7a34'], 4],
  ['rubypumpkin', 'Ruby Pumpkin', 'LEGENDARY', 7, 75, 'AUTUMN', 'pumpkin', 'rubybeet', 'pumpkin', ['#c03050', '#801828'], '#f07a8a', ['#3a7a3a', '#265c2a'], 2],
];

export const CROPS = [];
for (const b of BASE) CROPS.push({ ...b, parents: null, hybrid: false });
for (const h of HYBRIDS) {
  const [id, name, rarity, days, price, season, pA, pB, fruit, fruitColors, fruitHi, leaf, yieldN] = h;
  CROPS.push({
    id, name, rarity, days, price, season, fruit, fruitColors, fruitHi, leaf,
    parents: [pA, pB], hybrid: true, yield: yieldN,
    seedCost: rarity === 'LEGENDARY' ? 30 : rarity === 'RARE' ? 20 : 12,
  });
}

export const CROP_BY_ID = new Map(CROPS.map((c) => [c.id, c]));
export function cropName(id) {
  const c = CROP_BY_ID.get(id);
  return c ? c.name : id;
}
export function rarityColor(rarity) {
  return (RARITY[rarity] || RARITY.COMMON).color;
}
