import React, { useEffect, useRef, useState } from "react";

export default function PixelGrid({ cols = 24, rows = 12, cellSize = 28 }) {
  const [t, setT] = useState(0);
  const rafRef = useRef(null);

  // Speed & glow settings
  const speed = 3.0; // Increased speed for faster movement
  const falloff = 4; // This is the width of the band in cells

  // Color sequence (you can customize these)
  const colorSequence = [
    { hue: 200, saturation: 95 }, // Blue
    { hue: 280, saturation: 95 }, // Purple
  ];

  // Animation loop
  useEffect(() => {
    let start = performance.now();
    const step = (now) => {
      const elapsed = (now - start) / 1000;
      setT(elapsed);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Moving horizontal band position (bidirectional)
  const cycleLength = (cols + falloff) / speed;
  const timeInCycle = t % (cycleLength * 2);

  // This creates a "ping-pong" effect
  const floatX =
    timeInCycle <= cycleLength
      ? timeInCycle * speed - falloff
      : (cycleLength * 2 - timeInCycle) * speed - falloff;

  // Precompute all cell styles
  const grid = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Use absolute horizontal distance to create a vertical band
      const distance = Math.abs(c - floatX);
      let style = null;

      // Only apply style if the cell is within the falloff range
      if (distance < falloff) {
        // Intensity of the glow and color, from 1 (center) to 0 (edge)
        const intensity = 1 - distance / falloff;

        // Pick current hue from sequence based on position
        const colorIndex =
          Math.floor(t / cycleLength) % colorSequence.length;
        const { hue, saturation } = colorSequence[colorIndex];

        // Lightness and transparency are tied to intensity
        const lightness = 45 + intensity * 30;
        const alpha = 0.2 + intensity * 0.7;

        style = {
          backgroundColor: `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`,
          boxShadow: `0 0 ${16 * intensity}px hsla(${hue}, ${saturation}%, 60%, ${alpha * 0.9})`,
          borderColor: `rgba(0,0,0,0)`, // Set to transparent to remove the border
        };
      }

      grid.push({ r, c, style });
    }
  }

  return (
    <div className="p-5 flex justify-center">
      <div className="bg-[#0a0a0a] p-3 rounded-md shadow-[0_2px_0_rgba(255,255,255,0.03),inset_0_4px_0_rgba(255,255,255,0.02)]">
        <div
          className="grid gap-1.5 bg-[#0f0f0f] p-2 rounded-sm shadow-[inset_0_4px_8px_rgba(0,0,0,0.9)]"
          style={{
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
          }}
        >
          {grid.map(({ r, c, style }) => (
            <div
              key={`${r}-${c}`}
              className="rounded-[3px] border-[2px] border-none bg-[#010101] shadow-[inset_0_-3px_6px_rgba(0,0,0,0.6)] transition-all duration-150"
              style={{
                ...style,
                width: cellSize,
                height: cellSize,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}