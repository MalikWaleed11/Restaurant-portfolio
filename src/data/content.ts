import type { StaticImageData } from "next/image";
import cocktail from "@/assets/images/cocktail.jpg";
import diningRoom from "@/assets/images/dining-room.jpg";
import interior from "@/assets/images/interior.jpg";
import privateBackRoom from "@/assets/images/private-back-room.jpg";
import privateCounter from "@/assets/images/private-counter.jpg";
import privateWholeHouse from "@/assets/images/private-whole-house.jpg";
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
    alt: "Bright dining room with white tablecloths and tall windows",
    caption: "The garden room",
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

export type PrivateRoom = {
  name: string;
  capacity: string;
  description: string;
  features: readonly string[];
  price: string;
  image: StaticImageData;
  alt: string;
};

/** Spaces for private dining and events. */
export const privateRooms: PrivateRoom[] = [
  {
    name: "The Counter",
    capacity: "Up to 8 guests",
    description:
      "Eight seats at the wooden bar, facing the hearth. The chef cooks a tasting menu in front of you and talks you through every course.",
    features: ["Seven-course tasting menu", "Wine pairing from our list", "Tuesday to Thursday"],
    price: "From $95 per guest",
    image: privateCounter,
    alt: "A long wooden bar with stools, chalkboard menus and warm pendant lights",
  },
  {
    name: "The Back Room",
    capacity: "10 to 24 guests",
    description:
      "A dark-wood room with its own bar, tucked behind the kitchen. Made for birthdays, rehearsal dinners and long team suppers.",
    features: ["Sharing feast or set menu", "Your own host and bartender", "Screen for speeches and slides"],
    price: "From $120 per guest",
    image: privateBackRoom,
    alt: "A dimly lit private room with a carved wooden bar and a stained-glass window",
  },
  {
    name: "The Whole House",
    capacity: "Up to 80 guests",
    description:
      "Take over the dining room, bar and terrace for the night. The fire, the team and the playlist are all yours.",
    features: ["Menu planned with the chef", "Seated dinner or standing party", "Terrace included in summer"],
    price: "Ask us for a quote",
    image: privateWholeHouse,
    alt: "An empty modern dining room with copper chairs, booths and an open kitchen",
  },
];
