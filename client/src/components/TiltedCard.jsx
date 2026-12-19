import { useEffect, useRef, useState } from "react";

/**
 * Interactive 3D Tilt Card supporting desktop pointer tracking and fast mobile gyroscope (DeviceOrientationEvent).
 */
export function TiltedCard({ children, className = "", maxTilt = 10 }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    glareX: 50,
    glareY: 50,
    active: false,
    gyroActive: false,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    function handleOrientation(event) {
      if (event.beta == null || event.gamma == null) return;
      setTilt((prev) => {
        if (prev.active) return prev;
        // Responsive sensitivity (25 deg range -> full maxTilt) for snappy Android gyro feel
        const rx = Math.max(-maxTilt, Math.min(maxTilt, ((event.beta - 45) / 25) * maxTilt));
        const ry = Math.max(-maxTilt, Math.min(maxTilt, (event.gamma / 25) * maxTilt));
        const glareX = 50 + (ry / maxTilt) * 35;
        const glareY = 50 + (rx / maxTilt) * 35;
        return { rx: -rx, ry, glareX, glareY, active: false, gyroActive: true };
      });
    }

    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    }
    return () => {
      if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
        window.removeEventListener("deviceorientation", handleOrientation);
      }
    };
  }, [maxTilt]);

  function handlePointerMove(e) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 2 * maxTilt;
    const ry = (x - 0.5) * 2 * maxTilt;
    setTilt({
      rx,
      ry,
      glareX: x * 100,
      glareY: y * 100,
      active: true,
      gyroActive: false,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, glareX: 50, glareY: 50, active: false, gyroActive: false });
  }

  const transitionCss = tilt.active
    ? "transform 60ms ease-out"
    : tilt.gyroActive
    ? "transform 45ms linear"
    : "transform 300ms ease-out";

  return (
    <figure
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
          2
        )}deg) scale3d(${tilt.active ? 1.02 : 1}, ${tilt.active ? 1.02 : 1}, 1)`,
        transition: transitionCss,
        transformStyle: "preserve-3d",
      }}
      className={`relative overflow-hidden will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: tilt.active || tilt.gyroActive ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(20, 184, 166, 0.14), transparent 60%)`,
        }}
      />
      {children}
    </figure>
  );
}
