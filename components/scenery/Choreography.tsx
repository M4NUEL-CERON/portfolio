"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect } from "react";

// All the GSAP motion of the page. Everything here is decoration: the page is complete without it,
// and with reduced motion it only lifts the intro curtain set in <head> and does nothing else.
export function Choreography() {
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.removeAttribute("data-intro");
      return;
    }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      // Intro: the name rises letter by letter, then the rest of the sign. Any scroll, key or tap skips to the end.
      // No clipping mask on the name: it would cut the accent of CERÓN and box in its glow.
      const name = SplitText.create(".name span", { type: "chars" });
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => name.revert() })
        .from(name.chars, { yPercent: 45, autoAlpha: 0, duration: 1.1, stagger: 0.035 })
        .from(".hero-copy > :not(.name)", { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.35)
        .from(".bar", { y: -10, autoAlpha: 0, duration: 0.8 }, 0.25);
      root.removeAttribute("data-intro");
      const skip = () => intro.progress(1);
      const events = ["wheel", "keydown", "pointerdown", "touchstart"] as const;
      events.forEach((e) => addEventListener(e, skip, { once: true, passive: true }));
      cleanups.push(() => events.forEach((e) => removeEventListener(e, skip)));

      // Depth: as the hero scrolls away the far city, the elevated line and the clouds lag behind the near towers.
      gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
        .to(".hero .far", { y: 70 }, 0)
        .to(".hero .rail", { y: 40 }, 0)
        .to(".hero .clouds", { y: 140 }, 0)
        .to(".hero-copy", { y: -70, autoAlpha: 0.15 }, 0);

      // ...and with a mouse, the layers slide a little against each other.
      const hero = document.querySelector<HTMLElement>(".hero");
      if (hero && matchMedia("(pointer: fine)").matches) {
        const layers = [
          [gsap.quickTo(".hero .far", "x", { duration: 1.4, ease: "power3" }), -16],
          [gsap.quickTo(".hero .rail", "x", { duration: 1.4, ease: "power3" }), -9],
          [gsap.quickTo(".hero .clouds", "x", { duration: 2, ease: "power3" }), -28],
        ] as const;
        const move = (e: PointerEvent) => layers.forEach(([to, depth]) => to((e.clientX / innerWidth - 0.5) * depth));
        hero.addEventListener("pointermove", move);
        cleanups.push(() => hero.removeEventListener("pointermove", move));
      }

      // Section headings come up word by word from behind their baseline.
      gsap.utils.toArray<HTMLElement>("section:not(.hero) h2").forEach((h2) => {
        const words = SplitText.create(h2, { type: "words", mask: "words" }).words;
        gsap.from(words, { yPercent: 100, duration: 1, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: h2, start: "top 85%", once: true } });
      });

      // Each project's screenshot opens like the view from a train window pulling in.
      gsap.utils.toArray<HTMLElement>(".shot").forEach((shot) => {
        gsap.fromTo(shot, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "power3.inOut",
          scrollTrigger: { trigger: shot, start: "top 80%", once: true } });
      });

      // Rows of text settle into place as they arrive.
      const rows = ".line-head, .more li, .skill-group, .row, .close-top > *";
      gsap.set(rows, { y: 28, autoAlpha: 0 });
      ScrollTrigger.batch(rows, {
        start: "top 88%", once: true,
        onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08, ease: "expo.out" }),
      });

      // A train of light runs through each stack group: every logo flashes sodium in turn.
      gsap.utils.toArray<HTMLElement>(".skill-group").forEach((group) => {
        gsap.to(group.querySelectorAll(".icon:not(.ring)"), {
          keyframes: [{ backgroundColor: "#ffb627", duration: 0.18 }, { backgroundColor: "#c3cad6", duration: 0.7 }],
          stagger: 0.06, delay: 0.3, scrollTrigger: { trigger: group, start: "top 80%", once: true },
        });
      });
    });

    // project videos load and play only while on screen
    const reel = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
      }
    }, { threshold: 0.35 });
    document.querySelectorAll("video.shot").forEach((v) => reel.observe(v));
    cleanups.push(() => reel.disconnect());

    // trigger positions are measured now; the display font can still change line heights when it lands
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => { cleanups.forEach((c) => c()); ctx.revert(); };
  }, []);
  return null;
}
