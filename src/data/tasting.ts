import type { StaticImageData } from "next/image";
import caramelDessert from "@/assets/images/caramel-dessert.jpg";
import gardenSalad from "@/assets/images/garden-salad.jpg";
import raspberryCake from "@/assets/images/raspberry-cake.jpg";
import salmon from "@/assets/images/salmon.jpg";
import sharedPlates from "@/assets/images/shared-plates.jpg";
import smokedRibs from "@/assets/images/smoked-ribs.jpg";

export type Course = {
  /** Short stage name, e.g. "Sea". */
  stage: string;
  name: string;
  description: string;
  /** The glass poured with this course when the wine pairing is on. */
  wine: string;
  image: StaticImageData;
  alt: string;
};

/** The chef's tasting menu. Cinder & Sorrel is fictional, and so are these prices. */
export const tasting = {
  name: "The Hearth Tasting",
  /** Per guest, before tax and tip. */
  price: 95,
  /** Added per guest for the wine pairing. */
  pairing: 65,
  nights: "Thursday to Saturday",
  courses: [
    {
      stage: "Snacks",
      name: "From the hearth",
      description: "Charred sourdough with cultured butter and thyme honey, and a few small bites for the table",
      wine: "Grower Champagne, Brut Nature",
      image: sharedPlates,
      alt: "Overhead view of several plates of food shared on a wooden table",
    },
    {
      stage: "Garden",
      name: "Charred Market Greens",
      description: "Shaved vegetables, toasted seeds, sherry vinaigrette",
      wine: "Grüner Veltliner, Kamptal",
      image: gardenSalad,
      alt: "A dark bowl of leafy greens with red onion and seeds",
    },
    {
      stage: "Sea",
      name: "Cedar-Planked Salmon",
      description: "Charred leek, brown butter, crispy capers, dill",
      wine: "Pinot Noir, Willamette Valley",
      image: salmon,
      alt: "Seared salmon on a bed of greens in a dark glossy sauce",
    },
    {
      stage: "Fire",
      name: "14-Hour Smoked Short Rib",
      description: "Bourbon glaze, pickled shallot, ember potatoes",
      wine: "Syrah, Northern Rhône",
      image: smokedRibs,
      alt: "Glazed smoked ribs on a wooden board with tomatoes and pickles",
    },
    {
      stage: "Pre-dessert",
      name: "Raspberry Chantilly",
      description: "A small slice: vanilla sponge, mascarpone cream, fresh raspberries",
      wine: "Moscato d’Asti",
      image: raspberryCake,
      alt: "A slice of layered sponge cake topped with fresh raspberries",
    },
    {
      stage: "Dessert",
      name: "Burnt Caramel Sundae",
      description: "Smoked salt caramel, vanilla bean, cocoa nib crumble",
      wine: "Ten-year Tawny Port",
      image: caramelDessert,
      alt: "Caramel sauce being poured over ice cream on a dark plate",
    },
  ] satisfies Course[],
};
