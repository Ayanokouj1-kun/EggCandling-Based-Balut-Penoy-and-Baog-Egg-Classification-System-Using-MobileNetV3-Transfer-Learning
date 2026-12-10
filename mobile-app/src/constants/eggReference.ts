import { ImageSource } from 'expo-image';

import { EggClass } from '@/types/classification';

export interface EggReferenceInfo {
  title: string;
  subtitle: string;
  overview: string;
  candlingNote: string;
  image: ImageSource;
}

export type ReferenceEggClass = Exclude<EggClass, 'Unclassified'>;

export const EGG_REFERENCE: Record<ReferenceEggClass, EggReferenceInfo> = {
  Balut: {
    title: 'Balut',
    subtitle: 'Fertilized Embryo',
    overview:
      'Derived from the Tagalog word "balot" (meaning wrapped), referring to the developing duckling enclosed within the shell membrane after 14 to 18 days of incubation.',
    candlingNote:
      'Under candling illumination, a dense embryonic silhouette is visible alongside a branching vascular network and a well-defined air cell.',
    image: require('../../assets/images/reference/balut.png'),
  },
  Penoy: {
    title: 'Penoy',
    subtitle: 'Unfertilized / Soft Yolk',
    overview:
      'A Philippine classification for incubated duck eggs that remain unfertilized or arrest early in development, prized for their rich, custard-like yolk.',
    candlingNote:
      'Light transmits evenly through the interior, producing a clear, uniform amber glow without embryonic mass or blood vessels.',
    image: require('../../assets/images/reference/penoy.png'),
  },
  Baog: {
    title: 'Baog',
    subtitle: 'Non-Viable / Spoiled',
    overview:
      'From the Tagalog term "baog" (infertile or barren), denoting eggs that fail to develop or have undergone microbial spoilage during incubation.',
    candlingNote:
      'Candling reveals murky light diffusion, irregular dark mottling, or a detached air cell—indicating the egg is unfit for consumption.',
    image: require('../../assets/images/reference/baog.png'),
  },
};
