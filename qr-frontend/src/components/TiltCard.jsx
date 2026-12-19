import { useRef, useState } from "react";

const TiltCard = ({ children, className = "", intensity = 9 }) => {
  const cardRef = useRef(null);
  const [active, setActive] = useState(false);

  const handlePointerMove = (event) => {
    if (event.pointerType === "touch") {
      return;
    }

    const node = cardRef.current;
    if (!node) {
      return;
    }

    const rect = node.getBoundingClientRect();
    const px = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    node.style.setProperty("--rx", `${((0.5 - py) * intensity * 2).toFixed(2)}deg`);
    node.style.setProperty("--ry", `${((px - 0.5) * intensity * 2).toFixed(2)}deg`);
    node.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    node.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);

    if (!active) {
      setActive(true);
    }
  };

  const handlePointerLeave = () => {
    const node = cardRef.current;
    setActive(false);
    if (!node) {
      return;
    }
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--ry", "0deg");
    node.style.setProperty("--mx", "50%");
    node.style.setProperty("--my", "50%");
  };

  return (
    <div className="tilt-scene">
      <div
        ref={cardRef}
        className={`tilt-card ${active ? "is-active" : ""} ${className}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
      >
        {children}
      </div>
    </div>
  );
};

export default TiltCard;
