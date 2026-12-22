import { productImages, projectImages, heroImages } from './galleryImages';
import { b13Media } from './weeklyAggregationB13Media';
// Reuse existing 3D concepts; never present them as completed venues or approved layouts.
export const b20Media: Record<string, string[]> = {
  'preschool-playground-equipment-and-soft-play-design': [productImages.softPlay, productImages.indoorPlayground, projectImages.indoorProject],
  'safe-indoor-play-areas-for-6-year-olds': [productImages.indoorPlayground, productImages.ninjaCourse, projectImages.fecCenter],
  'soft-play-equipment-shopping-mall-solutions': [b13Media.mall, productImages.softPlay, productImages.indoorPlayground],
  'hotel-resort-indoor-play-amenity-design': [b13Media.hotel, productImages.softPlay, projectImages.indoorProject],
  'inclusive-play-center-design-for-children': [heroImages.home, productImages.softPlay, projectImages.fecCenter],
};
