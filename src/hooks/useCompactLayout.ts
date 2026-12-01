import { useEffect, useState } from "react";

export function useCompactLayout() {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const checkCompact = () => {
      const inIframe = window.self !== window.top;
      setIsCompact(inIframe ? true : window.innerHeight <= 600);
    };
    checkCompact();
    window.addEventListener("resize", checkCompact);
    return () => window.removeEventListener("resize", checkCompact);
  }, []);

  return isCompact;
}