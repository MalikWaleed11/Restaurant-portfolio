import type { StaticImageData } from "next/image";
import caramelDessert from "@/assets/images/caramel-dessert.jpg";
import gardenSalad from "@/assets/images/garden-salad.jpg";
import salmon from "@/assets/images/salmon.jpg";
import smokedRibs from "@/assets/images/smoked-ribs.jpg";

export type Dietary = "vegetarian" | "vegan" | "gluten-free";

export const DIETARY_LABELS: Record<Dietary, { short: string; long: string }> = {
  vegetarian: { short: "V", long: "Vegetarian" },
  vegan: { short: "VG", long: "Vegan" },
  "gluten-free": { short: "GF", long: "Gluten-free" },
};

export type MenuItem = {
  name: string;
  description: string;
  price: number | string;
  dietary?: Dietary[];
  signature?: boolean;
};

export type MenuCategory = {
  id: string;
  title: string;
  note?: string;
  items: MenuItem[];
};

export const menu: MenuCategory[] = [
  {
    id: "starters",
    title: "Starters",
    note: "Made for sharing — we suggest two or three for the table.",
    items: [
      {
        name: "Charred Sourdough",
        description: "Whipped cultured butter, smoked sea salt, thyme honey",
        price: 9,
        dietary: ["vegetarian"],
      },
      {
        name: "Charred Market Greens",
        description: "Shaved vegetables, toasted seeds, sherry vinaigrette",
        price: 15,
        dietary: ["vegan", "gluten-free"],
        signature: true,
      },
      {
        name: "Ember-Roasted Beets",
        description: "Whipped feta, pistachio dukkah, blood orange",
        price: 14,
        dietary: ["vegetarian", "gluten-free"],
      },
      {
        name: "Grilled Octopus",
        description: "Romesco, crispy potatoes, preserved lemon",
        price: 19,
        dietary: ["gluten-free"],
      },
      {
        name: "Wood-Fired Mushrooms",
        description: "Miso glaze, thyme, toasted hazelnut",
        price: 15,
        dietary: ["vegan", "gluten-free"],
      },
    ],
  },
  {
    id: "mains",
    title: "Mains",
    note: "Cooked over oak and cherry wood in our open hearth.",
    items: [
      {
        name: "Cedar-Planked Salmon",
        description: "Charred leek, brown butter, crispy capers, dill",
        price: 34,
        dietary: ["gluten-free"],
        signature: true,
      },
      {
        name: "14-Hour Smoked Short Rib",
        description: "Bourbon glaze, pickled shallot, ember potatoes",
        price: 42,
        dietary: ["gluten-free"],
        signature: true,
      },
      {
        name: "Half Roast Chicken",
        description: "Salsa verde, grilled lemon, roasting juices",
        price: 29,
        dietary: ["gluten-free"],
      },
      {
        name: "Hand-Rolled Pappardelle",
        description: "Wild mushroom ragù, aged parmesan, thyme",
        price: 26,
        dietary: ["vegetarian"],
      },
      {
        name: "Fire-Roasted Cauliflower",
        description: "Tahini, pomegranate, soft herbs, warm flatbread",
        price: 24,
        dietary: ["vegan"],
      },
      {
        name: "Dry-Aged Ribeye, 16oz",
        description: "Bone marrow butter, chimichurri, charred onion",
        price: 58,
        dietary: ["gluten-free"],
      },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    items: [
      {
        name: "Burnt Caramel Sundae",
        description: "Smoked salt caramel, vanilla bean, cocoa nib crumble",
        price: 12,
        dietary: ["vegetarian"],
        signature: true,
      },
      {
        name: "Raspberry Chantilly Cake",
        description: "Vanilla sponge, mascarpone cream, fresh raspberries",
        price: 13,
        dietary: ["vegetarian"],
      },
      {
        name: "Dark Chocolate Pot de Crème",
        description: "Flaky sea salt, olive oil, toasted bread",
        price: 11,
        dietary: ["vegetarian"],
      },
      {
        name: "Seasonal Sorbet Trio",
        description: "Ask your server about today's flavours",
        price: 9,
        dietary: ["vegan", "gluten-free"],
      },
    ],
  },
  {
    id: "drinks",
    title: "Drinks",
    note: "Natural and low-intervention wines from small growers.",
    items: [
      {
        name: "Smoked Old Fashioned",
        description: "Bourbon, demerara, orange bitters, applewood smoke",
        price: 16,
        dietary: ["vegan", "gluten-free"],
      },
      {
        name: "Thyme & Tonic",
        description: "Botanical gin, fresh thyme, pink grapefruit",
        price: 14,
        dietary: ["vegan", "gluten-free"],
      },
      {
        name: "Garden Spritz (zero-proof)",
        description: "Cucumber, elderflower, lime, soda",
        price: 9,
        dietary: ["vegan", "gluten-free"],
      },
      {
        name: "Wine by the Glass",
        description: "A rotating list of twelve natural wines",
        price: "from 12",
        dietary: ["vegan", "gluten-free"],
      },
      {
        name: "House Lemonade",
        description: "Meyer lemon, rosemary, sparkling water",
        price: 6,
        dietary: ["vegan", "gluten-free"],
      },
    ],
  },
];

export type SignatureDish = {
  name: string;
  blurb: string;
  image: StaticImageData;
  alt: string;
  course: string;
};

export const signatureDishes: SignatureDish[] = [
  {
    name: "Cedar-Planked Salmon",
    course: "Main",
    blurb: "Roasted on soaked cedar for a gentle smokiness, finished with brown butter.",
    image: salmon,
    alt: "Seared salmon on a bed of greens in a dark glossy sauce",
  },
  {
    name: "14-Hour Smoked Short Rib",
    course: "Main",
    blurb: "Low and slow over cherry wood, then lacquered with a bourbon glaze.",
    image: smokedRibs,
    alt: "Glazed smoked ribs on a wooden board with tomatoes and pickles",
  },
  {
    name: "Charred Market Greens",
    course: "Starter",
    blurb: "Whatever the farm sends us this week, kissed by the flames.",
    image: gardenSalad,
    alt: "A dark bowl of leafy greens with red onion and seeds",
  },
  {
    name: "Burnt Caramel Sundae",
    course: "Dessert",
    blurb: "Smoked-salt caramel poured tableside over vanilla bean ice cream.",
    image: caramelDessert,
    alt: "Caramel sauce being poured over ice cream on a dark plate",
  },
];

export function formatPrice(price: MenuItem["price"]): string {
  return typeof price === "number" ? `$${price}` : `$${price.replace(/^from /, "")}+`;
}
