import React from "react";
import PixelGrid from "./PixelGrid";

export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <PixelGrid cols={24} rows={12} cellSize={28} />
    </div>
  );
}
