import { productImages } from './galleryImages';
import jungleGym from '@/assets/b17-jungle-gym.jpg';

// Existing equipment renders are references, not completed venue evidence.
export const b18Media: Record<string, string[]> = {
  'toddler-soft-play-area-design': [productImages.softPlay, productImages.indoorPlayground, jungleGym],
  'hygienic-indoor-playground-for-infants': [productImages.softPlay, productImages.indoorPlayground, jungleGym],
  'safe-indoor-playground-equipment-for-small-spaces': [jungleGym, productImages.softPlay, productImages.indoorPlayground],
  'restaurant-indoor-playground-layout-design': [productImages.indoorPlayground, productImages.softPlay, jungleGym],
  'indoor-playground-cafe-business-model': [productImages.softPlay, productImages.indoorPlayground, jungleGym],
};