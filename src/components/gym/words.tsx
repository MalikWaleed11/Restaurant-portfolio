import classCore from "@/assets/gym/class-core.jpg";
import classHiit from "@/assets/gym/class-hiit.jpg";
import classMobility from "@/assets/gym/class-mobility.jpg";
import classStrength from "@/assets/gym/class-strength.jpg";
import spaceRacks from "@/assets/gym/space-racks.jpg";
import trial from "@/assets/gym/trial.jpg";
import { TypeBand } from "@/components/type-band";

/**
 * The gym's motto in giant poster type that slides past with the scroll, on
 * a block of the gym's lime.
 */
export function GymWords() {
  return (
    <TypeBand
      block
      className="py-14 lg:py-20"
      typeClassName="font-display text-[clamp(4rem,13vw,12rem)] uppercase"
      rows={[
        [
          { word: "Lift heavy", image: classStrength },
          { word: "Move well", image: classMobility, tone: "hollow" },
          { word: "Sweat", image: classHiit },
        ],
        [
          { word: "Show up", image: classCore, tone: "hollow" },
          { word: "Get strong", image: spaceRacks },
          { word: "Repeat", image: trial, tone: "hollow" },
        ],
      ]}
    />
  );
}
