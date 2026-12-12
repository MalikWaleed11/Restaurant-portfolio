import cocktail from "@/assets/images/cocktail.jpg";
import gardenSalad from "@/assets/images/garden-salad.jpg";
import interior from "@/assets/images/interior.jpg";
import raspberryCake from "@/assets/images/raspberry-cake.jpg";
import salmon from "@/assets/images/salmon.jpg";
import sharedPlates from "@/assets/images/shared-plates.jpg";
import smokedRibs from "@/assets/images/smoked-ribs.jpg";
import terrace from "@/assets/images/terrace.jpg";
import { TypeBand } from "@/components/type-band";

/** What goes into the food, in big italic type that slides past with the scroll. */
export function HearthWords() {
  return (
    <TypeBand
      className="pt-4 pb-20 lg:pt-6 lg:pb-28"
      typeClassName="font-display text-[clamp(3.5rem,10vw,9.5rem)] font-light text-cream italic"
      rows={[
        [
          { word: "Oak", image: smokedRibs },
          { word: "Cherry", image: salmon, tone: "accent" },
          { word: "Smoke", image: gardenSalad },
          { word: "Salt", image: sharedPlates, tone: "accent" },
        ],
        [
          { word: "Fire", image: cocktail, tone: "accent" },
          { word: "Bread", image: raspberryCake },
          { word: "Wine", image: terrace, tone: "accent" },
          { word: "Friends", image: interior },
        ],
      ]}
    />
  );
}
