import cocktail from "@/assets/images/cocktail.jpg";
import gardenSalad from "@/assets/images/garden-salad.jpg";
import interior from "@/assets/images/interior.jpg";
import raspberryCake from "@/assets/images/raspberry-cake.jpg";
import salmon from "@/assets/images/salmon.jpg";
import sharedPlates from "@/assets/images/shared-plates.jpg";
import smokedRibs from "@/assets/images/smoked-ribs.jpg";
import terrace from "@/assets/images/terrace.jpg";
import { TypeBand } from "@/components/type-band";

/**
 * What goes into the food, in big type that slides past with the scroll, on
 * a block of the restaurant's ember orange.
 */
export function HearthWords() {
  return (
    <TypeBand
      block
      className="py-14 lg:py-20"
      typeClassName="font-display text-[clamp(3.5rem,11vw,10.5rem)] uppercase"
      rows={[
        [
          { word: "Oak", image: smokedRibs },
          { word: "Cherry", image: salmon, tone: "hollow" },
          { word: "Smoke", image: gardenSalad },
          { word: "Salt", image: sharedPlates, tone: "hollow" },
        ],
        [
          { word: "Fire", image: cocktail, tone: "hollow" },
          { word: "Bread", image: raspberryCake },
          { word: "Wine", image: terrace, tone: "hollow" },
          { word: "Friends", image: interior },
        ],
      ]}
    />
  );
}
