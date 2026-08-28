import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "./index.css";

gsap.registerPlugin(ScrollTrigger);

const projects = [
  { id: 1, name: "project_1", image: "/images/project_1.jpeg" },
  { id: 2, name: "project_2", image: "/images/project_2.jpeg" },
  { id: 3, name: "project_3", image: "/images/project_3.jpeg" },
  { id: 4, name: "project_4", image: "/images/project_4.jpeg" },
  { id: 5, name: "project_5", image: "/images/project_5.jpeg" },
  { id: 6, name: "project_6", image: "/images/project_6.jpeg" },
];

function App() {
  const scrollTrackRef = useRef(null);
  const namesRef = useRef([]);
  const visualsRef = useRef([]);

  useEffect(() => {
    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    const ticker = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    const config = { driftAmount: 300 };
    const names = namesRef.current;
    const visuals = visualsRef.current;
    const stepCount = names.length - 1;

    scrollTrackRef.current.style.height = `${(stepCount + 1) * 100}vh`;

    const updateNames = (progress) => {
      const position = progress * stepCount;
      const current = Math.min(Math.floor(position), stepCount - 1);
      const local = gsap.utils.clamp(0, 1, position - current);

      names.forEach((name, index) => {
        let scaleY = 0,
          origin = "bottom center";
        if (index < current) {
          scaleY = 0;
          origin = "top center";
        } else if (index === current) {
          scaleY = 1 - local;
          origin = "top center";
        } else if (index === current + 1) {
          scaleY = local;
          origin = "bottom center";
        }
        gsap.set(name, { scaleY, transformOrigin: origin });
      });
    };

    const updateVisuals = (progress) => {
      const position = progress * stepCount;
      visuals.forEach((visual) => {
        const project = Number(visual.dataset.project);
        const local = position - (project - 1);
        let scale = 0,
          yPercent = 0;
        if (local > 0 && local < 1) scale = local;
        else if (local >= 1 && local < 2) {
          const exit = local - 1;
          scale = 1 - exit;
          yPercent = -exit * config.driftAmount;
        }
        gsap.set(visual, { scale, yPercent, transformOrigin: "bottom left" });
      });
    };

    const update = (progress) => {
      updateNames(progress);
      updateVisuals(progress);
    };

    names.forEach((name, index) => gsap.set(name, { zIndex: index }));
    visuals.forEach((visual, index) =>
      gsap.set(visual, { zIndex: 100 + index, scale: 0 })
    );

    update(0);

    const trigger = ScrollTrigger.create({
      trigger: scrollTrackRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      onUpdate: (self) => update(self.progress),
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(ticker);
      lenis.destroy();
    };
  }, []);

  return (
    <main className="relative w-full">
      <section className="fixed inset-0 border border-white/20 z-10 h-screen w-full overflow-hidden bg-black p-4">
        <div className="relative h-full w-full overflow-hidden">
          {projects.map((project, index) => (
            <div
              key={project.id}
              ref={(el) => (namesRef.current[index] = el)}
              className="absolute right-0 top-0 flex h-full w-[75px] origin-top items-center justify-center overflow-hidden border border-white will-change-transform"
            >
              <div className="flex h-full w-full items-center justify-center bg-violet-600 text-sm font-bold border border-white/20 uppercase tracking-widest text-white [writing-mode:vertical-rl]">
                {project.name}
              </div>
            </div>
          ))}
          {projects.map((project) => (
            <div
              key={project.id}
              data-project={project.id}
              ref={(el) => { if (el) visualsRef.current[project.id - 1] = el; }}
              className="absolute bottom-0 left-0 aspect-square w-[300px] max-w-[40%] overflow-hidden rounded-lg border border-white/30 will-change-transform"
            >
              <img src={project.image} alt={project.name} className="block h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </section>
      <div ref={scrollTrackRef} className="relative w-full" />
    </main>
  );
}

export default App;
