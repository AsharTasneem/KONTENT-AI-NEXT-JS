"use client";
import { ReactNode, useEffect, createContext, useContext, useState } from "react";
import Lenis from "@studio-freight/lenis";

// Create context with proper typing
const LenisContext = createContext<Lenis | null>(null);

// Hook to use Lenis instance
export function useLenis() {
  return useContext(LenisContext);
}

export default function LenisProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const lenisInstance = new Lenis({
      lerp: 0.1,
      duration: 0.1,
      smoothWheel: true,
    });

    // Set the instance in state so context consumers can access it
    setLenis(lenisInstance);

    function raf(time: number) {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenisInstance.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      {children}
    </LenisContext.Provider>
  );
}