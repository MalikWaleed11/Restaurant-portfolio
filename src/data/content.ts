import type { StaticImageData } from "next/image";
import cocktail from "@/assets/images/cocktail.jpg";
import diningRoom from "@/assets/images/dining-room.jpg";
import interior from "@/assets/images/interior.jpg";
import raspberryCake from "@/assets/images/raspberry-cake.jpg";
import sharedPlates from "@/assets/images/shared-plates.jpg";
import smokedRibs from "@/assets/images/smoked-ribs.jpg";
import terrace from "@/assets/images/terrace.jpg";

/** Sample guest quotes for this fictional restaurant. */
export const testimonials = [
  {
    quote:
      "The short rib alone is worth the trip. Warm room, wonderful staff, and a wine list that made us want to try everything.",
    name: "Amara O.",
    detail: "Anniversary dinner",
  },
  {
    quote:
      "We came for a quick drink at the bar and stayed for four courses. The smoked old fashioned is theatre in a glass.",
    name: "Daniel K.",
    detail: "Friday night regular",
  },
  {
    quote:
      "Every plate tasted like it had a story. They handled my gluten allergy without any fuss — I felt completely looked after.",
    name: "Sofia R.",
    detail: "Birthday celebration",
  },
  {
    quote:
      "Sunday brunch on the terrace is our new ritual. Charred sourdough, strong coffee, and nobody rushing you out the door.",
    name: "Marcus & Lee",
    detail: "Sunday brunch",
  },
] as const;

export type GalleryImage = {
  src: StaticImageData;
  alt: string;
  caption: string;
};

export const gallery: GalleryImage[] = [
  {
    src: interior,
    alt: "Dimly lit dining room with wooden tables and warm pendant lights",
    caption: "The main dining room",
  },
  {
    src: sharedPlates,
    alt: "Overhead view of several plates of food shared on a wooden table",
    caption: "Plates for the table",
  },
  {
    src: cocktail,
    alt: "An amber cocktail garnished with rosemary on a wooden bar",
    caption: "Smoked old fashioned",
  },
  {
    src: raspberryCake,
    alt: "A slice of layered sponge cake topped with fresh raspberries",
    caption: "Raspberry chantilly cake",
  },
  {
    src: diningRoom,
    alt: "Bright private dining room with white tablecloths and tall windows",
    caption: "The private dining room",
  },
  {
    src: smokedRibs,
    alt: "Smoked ribs with tomatoes and pickles on a wooden board",
    caption: "Straight from the smoker",
  },
  {
    src: terrace,
    alt: "Covered outdoor terrace with tables set beside the water",
    caption: "The summer terrace",
  },
];
