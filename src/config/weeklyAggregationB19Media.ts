import { productImages } from './galleryImages';
import { b13Media } from './weeklyAggregationB13Media';
import { b16Media } from './weeklyAggregationB16Media';
// Reuse existing 3D concepts, never present them as material samples or finished venues.
export const b19Media: Record<string, string[]> = {
  'private-indoor-playground-party-room-design': [b13Media.party, productImages.indoorPlayground, productImages.softPlay],
  'first-birthday-soft-play-equipment-for-venues': [b13Media.birthday, productImages.softPlay, productImages.indoorPlayground],
  'indoor-playground-maintenance-and-cleaning-guide': b16Media['indoor-playground-maintenance-and-cleaning-guide'],
  'soft-play-foam-and-material-specifications': [productImages.softPlay, productImages.indoorPlayground, productImages.ninjaCourse],
  'commercial-indoor-playground-flooring-and-mats': [productImages.indoorPlayground, productImages.softPlay, productImages.ninjaCourse],
};
