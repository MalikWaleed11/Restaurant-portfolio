import { gsap, MOTION_OK } from "@/lib/gsap";

/**
 * A spark flies from the button that was tapped into the order bar's bag,
 * which then bounces. Skipped for anyone who prefers less motion.
 */
export function flyToBag(from: DOMRect) {
  if (!window.matchMedia(MOTION_OK).matches) return;
  // Wait a frame, so the bar exists after the first dish is added.
  requestAnimationFrame(() => {
    const bar = document.getElementById("order-bar");
    const bag = document.getElementById("order-bag");
    if (!bar || !bag) return;
    const to = bag.getBoundingClientRect();
    // The bar may still be sliding in: aim for where it will end up.
    const settleY = Number(gsap.getProperty(bar, "y")) || 0;

    const size = 14;
    const startX = from.left + from.width / 2 - size / 2;
    const startY = from.top + from.height / 2 - size / 2;
    const spark = document.createElement("span");
    spark.setAttribute("aria-hidden", "true");
    spark.className =
      "pointer-events-none fixed top-0 left-0 z-[70] size-3.5 rounded-full bg-ember shadow-[0_0_18px_4px_rgb(232_135_58/0.7)]";
    document.body.append(spark);
    gsap.set(spark, { x: startX, y: startY });

    const dx = to.left + to.width / 2 - size / 2;
    const dy = to.top - settleY + to.height / 2 - size / 2;
    gsap
      .timeline({
        onComplete: () => {
          spark.remove();
          gsap.fromTo(bag, { scale: 1.4 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.35)" });
        },
      })
      .to(spark, { x: dx, duration: 0.65, ease: "power1.inOut" }, 0)
      .to(spark, { y: dy, duration: 0.65, ease: "back.in(1.7)" }, 0)
      .to(spark, { scale: 0.45, duration: 0.65, ease: "power2.in" }, 0);
  });
}
