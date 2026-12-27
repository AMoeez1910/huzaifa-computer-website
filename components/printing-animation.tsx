"use client";

import dynamic from "next/dynamic";

// Loaded on demand so the animation player stays out of every other page.
const Player = dynamic(
  async () => {
    const [{ default: Lottie }, { default: animation }] = await Promise.all([
      import("lottie-react"),
      import("@/public/lottie/Printing.json"),
    ]);
    return function Player() {
      return <Lottie animationData={animation} aria-hidden />;
    };
  },
  { ssr: false },
);

export function PrintingAnimation() {
  return (
    <div className="h-64 w-64">
      <Player />
    </div>
  );
}
