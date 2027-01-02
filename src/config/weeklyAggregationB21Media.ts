import { productImages, projectImages, heroImages } from './galleryImages';
// Reuse existing 3D concepts; never present them as completed venues, licensed rooms or priced projects.
export const b21Media: Record<string, string[]> = {
  'daycare-indoor-playground-equipment': [productImages.softPlay, productImages.indoorPlayground, projectImages.indoorProject],
  'church-indoor-playground-equipment': [productImages.softPlay, productImages.indoorPlayground, heroImages.home],
  'ninja-warrior-course-for-kids-indoor-playground': [productImages.ninjaCourse, productImages.indoorPlayground, productImages.trampolinePark],
  'turnkey-indoor-playground-installation-services': [productImages.indoorPlayground, productImages.softPlay, projectImages.fecCenter],
  'soft-play-equipment-supplier-cost-breakdown': [productImages.softPlay, productImages.indoorPlayground, projectImages.indoorProject],
};
