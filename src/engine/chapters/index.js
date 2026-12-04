import { incident } from './ch00-incident.js';
import { room } from './ch01-room.js';
import { inventory } from './ch02-inventory.js';
import { door } from './ch03-door.js';
import { metamorphosis } from './ch04-metamorphosis.js';
import { apple } from './ch05-apple.js';
import { record } from './ch06-record.js';

/**
 * Chapter registry. Chapters hand over by name (ctx.run('door')) instead of
 * importing each other, so the order of the story lives in one place and
 * chapters can be reordered, skipped or tested in isolation.
 */
export const CHAPTERS = { incident, room, inventory, door, metamorphosis, apple, record };

export { tourStep } from './ch01-room.js';
export { inspect, closeDoc, onInventoryButton, onInventoryFile, onInventoryClose } from './ch02-inventory.js';
export { listen } from './ch03-door.js';
export { morphTick } from './ch04-metamorphosis.js';
export { sign } from './ch06-record.js';
