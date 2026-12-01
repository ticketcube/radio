import { useEffect } from "react";

export function useIframeAutoResize() {
  useEffect(() => {
    if (window.self === window.top) return;

    const send = () => {
      if (window.parent) {
        window.parent.postMessage(
          { type: "otw-widget-height", height: Math.ceil(document.documentElement.scrollHeight) },
          "*"
        );
      }
    };

    const ro = new ResizeObserver(send);
    ro.observe(document.body);
    send();
    return () => ro.disconnect();
  }, []);
}