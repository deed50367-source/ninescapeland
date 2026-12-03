import jungleGym from '@/assets/b17-jungle-gym.jpg';
import pirateShip from '@/assets/b17-pirate-ship.jpg';
import spaceTheme from '@/assets/b17-space-theme.jpg';
import rolePlayTown from '@/assets/b17-role-play-town.jpg';
import multiZone from '@/assets/b17-2000sqm.jpg';
import { productImages } from './galleryImages';
const { softPlay, indoorPlayground, trampolinePark } = productImages;
export const b17Media: Record<string, string[]> = {
  'commercial-indoor-jungle-gym-equipment': [jungleGym, indoorPlayground, softPlay],
  'pirate-ship-themed-indoor-playground-equipment': [pirateShip, indoorPlayground, softPlay],
  'space-themed-indoor-playground-equipment': [spaceTheme, softPlay, indoorPlayground],
  'commercial-role-play-town-equipment': [rolePlayTown, softPlay, indoorPlayground],
  '2000-sqm-indoor-playground-equipment-configuration': [multiZone, indoorPlayground, trampolinePark],
};
