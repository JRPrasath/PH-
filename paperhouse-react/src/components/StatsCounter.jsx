import { useEffect, useRef, useState } from "react";
import { stats } from "../data/siteData";

export default function StatsCounter() {
  const boxRef = useRef(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setStart(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    if (boxRef.current) observer.observe(boxRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <article ref={boxRef} className="stats-grid">
      {stats.map((stat) => (
        <CounterCard key={stat.label} target={stat.value} suffix={stat.suffix} label={stat.label} start={start} />
      ))}
    </article>
  );
}

function CounterCard({ target, suffix, label, start }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    const durationMs = 1200;
    const stepMs = 30;
    const totalSteps = Math.ceil(durationMs / stepMs);
    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep += 1;
      const progress = Math.min(1, currentStep / totalSteps);
      const eased = 1 - (1 - progress) ** 2;
      setCount(Math.round(target * eased));
      if (progress >= 1) clearInterval(timer);
    }, stepMs);
    return () => clearInterval(timer);
  }, [start, target]);

  return (
    <div className="stat">
      <h3>{count}{suffix}</h3>
      <p>{label}</p>
    </div>
  );
}
