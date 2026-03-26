// "use client";
// import React, { useEffect, useRef, ReactNode, useState } from "react";
// import gsap from "gsap";
// import ScrollTrigger from "gsap/dist/ScrollTrigger";

// gsap.registerPlugin(ScrollTrigger);

// type LineUpAnimProps = {
//   children: ReactNode;
//   className?: string;
//   animationDuration?: number;
//   animationDelay?: number;
//   ease?: string;
//   startPosition?: string;
//   once?: boolean;
//   /** CSS selector for a custom trigger (optional) */
//   trigger?: string;
//   markers?: boolean;
// };

// const LineUpAnim: React.FC<LineUpAnimProps> = ({
//   children,
//   className = "",
//   animationDuration = 0.8,
//   animationDelay = 0,
//   ease = "power3.out",
//   startPosition = "top 80%",
//   once = true,
//   trigger,
//   markers = false,
// }) => {
//   const containerRef = useRef<HTMLDivElement | null>(null);
//   const triggerRef = useRef<HTMLDivElement | null>(null);

//   // Tracks the active cleanup for current animation build
//   const cleanupRef = useRef<(() => void) | null>(null);
//   // Force re-run effect by bumping a key
//   const [reseed, setReseed] = useState(0);
  
//   // Live "isAllowed" that reacts to body class changes
//   const [isAllowed, setIsAllowed] = useState<boolean>(false);

//   useEffect(() => {
//     if (typeof window === "undefined" || !document?.body) return;

//     const compute = () =>
//       document.body.classList.contains("disclaimer-remove");

//     // set initial
//     setIsAllowed(compute());

//     // observe body class changes
//     const observer = new MutationObserver(() => setIsAllowed(compute()));
//     observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

//     return () => observer.disconnect();
//   }, []);

//   // Animation effect runs ONLY when not allowed
//   useEffect(() => {
//     if (!isAllowed) return; // skip all animation logic when allowed

//     const container = containerRef.current;
//     const triggerEl = triggerRef.current;
//     if (!container) return;

//     const ctx = gsap.context(() => {
//       // Normalize direction if RTL
//       const isRtl =
//         getComputedStyle(container).direction === "rtl" ||
//         document.documentElement.dir === "rtl";
//       if (isRtl) container.style.direction = "rtl";

//       // keep original child HTML to restore later
//       const child = container.firstElementChild as HTMLElement | null;
//       if (!child) return;
//       const originalHTML = child.innerHTML;

//       // Check for empty p tags and add br elements
//       const emptyPTags = child.querySelectorAll('p');
//       emptyPTags.forEach(p => {
//         if (!p.textContent?.trim() && p.children.length === 0) {
//           const br = document.createElement('br');
//           p.appendChild(br);
//         }
//       });

//       // --- split text into spans (words + whitespace + hyphen handling + <br/>) ---
//       const processTextContent = (element: HTMLElement): HTMLSpanElement[] => {
//         const wordSpans: HTMLSpanElement[] = [];

//         const processNode = (node: Node) => {
//           if (node.nodeType === Node.TEXT_NODE) {
//             const text = node.textContent || "";
//             if (!text.trim()) return;
//             const parts = text.split(/(\s+)/).filter(p => p.length > 0);
//             parts.forEach(part => {
//               if (/\s+/.test(part)) {
//                 const s = document.createElement("span");
//                 s.textContent = part;
//                 wordSpans.push(s);
//               } else if (part.includes("-")) {
//                 const hy = part.split("-");
//                 hy.forEach((h, i) => {
//                   if (h.trim()) {
//                     const s = document.createElement("span");
//                     s.textContent = h;
//                     wordSpans.push(s);
//                   }
//                   if (i < hy.length - 1) {
//                     const hs = document.createElement("span");
//                     hs.textContent = "-";
//                     wordSpans.push(hs);
//                   }
//                 });
//               } else {
//                 const s = document.createElement("span");
//                 s.textContent = part;
//                 wordSpans.push(s);
//               }
//             });
//           } else if (node.nodeType === Node.ELEMENT_NODE) {
//             const el = node as HTMLElement;
//             if (el.tagName.toLowerCase() === "br") {
//               const brSpan = document.createElement("span");
//               brSpan.appendChild(document.createElement("br"));
//               brSpan.className = "br-element";
//               wordSpans.push(brSpan);
//             } else {
//               Array.from(node.childNodes).forEach(processNode);
//             }
//           }
//         };

//         Array.from(element.childNodes).forEach(processNode);
//         return wordSpans;
//       };

//       const wordSpans = processTextContent(child);
//       child.innerHTML = "";
//       wordSpans.forEach(s => child.appendChild(s));

//       // group by visual lines (offsetTop)
//       const lineGroups: HTMLSpanElement[][] = [];
//       let currentLine: HTMLSpanElement[] = [];
//       let currentTop: number | null = null;

//       wordSpans.forEach(span => {
//         if (span.classList.contains("br-element")) {
//           if (currentLine.length) lineGroups.push(currentLine);
//           lineGroups.push([span]);
//           currentLine = [];
//           currentTop = null;
//           return;
//         }
//         const top = span.offsetTop;
//         if (currentTop === null) currentTop = top;
//         if (top !== currentTop) {
//           if (currentLine.length) lineGroups.push(currentLine);
//           currentLine = [span];
//           currentTop = top;
//         } else {
//           currentLine.push(span);
//         }
//       });
//       if (currentLine.length) lineGroups.push(currentLine);

//       // rebuild with wrappers
//       child.innerHTML = "";
//       lineGroups.forEach(group => {
//         const wrapper = document.createElement("div");
//         wrapper.className = "line-wrapper";
//         const brOnly = group.length === 1 && group[0].classList.contains("br-element");
//         if (!brOnly) wrapper.style.overflow = "hidden";
//         const lineDiv = document.createElement("div");
//         lineDiv.className = "line";
//         group.forEach(s => lineDiv.appendChild(s));
//         wrapper.appendChild(lineDiv);
//         child.appendChild(wrapper);
//       });

//       // animate
//       const lineEls = child.querySelectorAll(".line");
//       const triggerTarget = trigger
//         ? (document.querySelector(trigger) as Element | null)
//         : (triggerEl as Element | null);

//       gsap.fromTo(
//         lineEls,
//         { y: 50, opacity: 0 },
//         {
//           y: 0,
//           opacity: 1,
//           duration: animationDuration,
//           delay: animationDelay,
//           ease,
//           stagger: 0.1,
//           scrollTrigger: {
//             trigger: triggerTarget ?? container,
//             once,
//             markers,
//             start: startPosition,
//           },
//         }
//       );

//       // ensure we restore original on cleanup
//       return () => {
//         // kill only triggers created in this context
//         ScrollTrigger.getAll().forEach(st => {
//           if (st.trigger === (triggerTarget ?? container)) st.kill();
//         });
//         child.innerHTML = originalHTML;
//       };
//     }, containerRef);

//     return () => ctx.revert();
//     // re-run when animation settings or permission flip
//   }, [
//     isAllowed,
//     animationDuration,
//     animationDelay,
//     ease,
//     startPosition,
//     once,
//     trigger,
//     markers,
//   ]);


//   // ✅ Requirement: when allowed => return the "hello" part
//   if (!isAllowed) {
//     return (
//       <span>
//         {children}
//       </span>
//     );
//   }

//   // Otherwise run full animation logic
//   return (
//     <div ref={triggerRef} className={`lineup-wrapper ${className}`}>
//       <div ref={containerRef} className="lineup-container">
//         {children}
//       </div>
//     </div>
//   );
// };

// export default LineUpAnim;

"use client";
import React, { useEffect, useRef, ReactNode, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type LineUpAnimProps = {
  children: ReactNode;
  className?: string;
  animationDuration?: number;
  animationDelay?: number;
  ease?: string;
  startPosition?: string;
  once?: boolean;
  /** CSS selector for a custom trigger (optional) */
  trigger?: string;
  markers?: boolean;
};

const LineUpAnim: React.FC<LineUpAnimProps> = ({
  children,
  className = "",
  animationDuration = 0.8,
  animationDelay = 0,
  ease = "power3.out",
  startPosition = "top 80%",
  once = true,
  trigger,
  markers = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  // Tracks the active cleanup for current animation build
  const cleanupRef = useRef<(() => void) | null>(null);
  // Force re-run effect by bumping a key
  const [reseed, setReseed] = useState(0);
  
  // Live "isAllowed" that reacts to body class changes
  const [isAllowed, setIsAllowed] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || !document?.body) return;

    const compute = () =>
      document.body.classList.contains("disclaimer-remove");

    // set initial
    setIsAllowed(compute());

    // observe body class changes
    const observer = new MutationObserver(() => setIsAllowed(compute()));
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  // === Resize / Orientation logic with breakpoint buckets ===
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Descending so we can pick the first match
    const BREAKPOINTS = [1920, 1680, 1440, 1280, 991, 600, 0];

    const bucketOf = (w: number) => {
      for (let i = 0; i < BREAKPOINTS.length; i++) {
        if (w >= BREAKPOINTS[i]) return BREAKPOINTS[i];
      }
      return 0;
    };

    // Keep current bucket + last width for delta-based fallbacks
    const currentBucketRef = { val: bucketOf(window.innerWidth) };
    const lastWidthRef = { val: window?.innerWidth };

    const killAndReseed = () => {
      cleanupRef.current?.();
      cleanupRef.current = null;

      const host = containerRef.current;
      if (host) {
        host.removeAttribute("data-animated");
        host.style.visibility = "";
        host.style.overflow = "";
      }

      const rebuild = () => {
        setReseed((x) => x + 1);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      };

      const fontsReady = (document as any).fonts?.ready;
      if (fontsReady && typeof fontsReady.then === "function") {
        fontsReady.then(rebuild).catch(rebuild);
      } else {
        rebuild();
      }
    };

    const debounce = (fn: (...args: any[]) => void, delay = 300) => {
      let t: any;
      return (...args: any[]) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), delay);
      };
    };

    const onResize = debounce(() => {
      const w = window.innerWidth;
      const nextBucket = bucketOf(w);
      const prevBucket = currentBucketRef.val;
      const widthDelta = Math.abs(w - lastWidthRef.val);

      // Rebuild if we crossed a breakpoint bucket (e.g., 1920→1680→1440)
      if (nextBucket !== prevBucket) {
        currentBucketRef.val = nextBucket;
        lastWidthRef.val = w;
        killAndReseed();
        return;
      }

      // Optional: if layout shifts a lot within same bucket, still rebuild
      // Tweak 80px to your taste, or remove if you only want bucket-based.
      if (widthDelta >= 80) {
        lastWidthRef.val = w;
        killAndReseed();
      } else {
        lastWidthRef.val = w;
      }
    }, 300);

    const onOrientation = debounce(() => {
      // Orientation change → always rebuild
      killAndReseed();
    }, 300);

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientation);

    return () => {
      window.removeEventListener("resize", onResize as any);
      window.removeEventListener("orientationchange", onOrientation as any);
    };
  }, []);

  // Animation effect runs ONLY when allowed
  useEffect(() => {
    if (!isAllowed) return; // skip all animation logic when not allowed

    const container = containerRef.current;
    const triggerEl = triggerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      // Normalize direction if RTL
      const isRtl =
        getComputedStyle(container).direction === "rtl" ||
        document.documentElement.dir === "rtl";
      if (isRtl) container.style.direction = "rtl";

      // keep original child HTML to restore later
      const child = container.firstElementChild as HTMLElement | null;
      if (!child) return;
      const originalHTML = child.innerHTML;

      // Check for empty p tags and add br elements
      const emptyPTags = child.querySelectorAll('p');
      emptyPTags.forEach(p => {
        if (!p.textContent?.trim() && p.children.length === 0) {
          const br = document.createElement('br');
          p.appendChild(br);
        }
      });

      // --- split text into spans (words + whitespace + hyphen handling + <br/>) ---
      const processTextContent = (element: HTMLElement): HTMLSpanElement[] => {
        const wordSpans: HTMLSpanElement[] = [];

        const processNode = (node: Node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent || "";
            if (!text.trim()) return;
            const parts = text.split(/(\s+)/).filter(p => p.length > 0);
            parts.forEach(part => {
              if (/\s+/.test(part)) {
                const s = document.createElement("span");
                s.textContent = part;
                wordSpans.push(s);
              } else if (part.includes("-")) {
                const hy = part.split("-");
                hy.forEach((h, i) => {
                  if (h.trim()) {
                    const s = document.createElement("span");
                    s.textContent = h;
                    wordSpans.push(s);
                  }
                  if (i < hy.length - 1) {
                    const hs = document.createElement("span");
                    hs.textContent = "-";
                    wordSpans.push(hs);
                  }
                });
              } else {
                const s = document.createElement("span");
                s.textContent = part;
                wordSpans.push(s);
              }
            });
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as HTMLElement;
            if (el.tagName.toLowerCase() === "br") {
              const brSpan = document.createElement("span");
              brSpan.appendChild(document.createElement("br"));
              brSpan.className = "br-element";
              wordSpans.push(brSpan);
            } else {
              Array.from(node.childNodes).forEach(processNode);
            }
          }
        };

        Array.from(element.childNodes).forEach(processNode);
        return wordSpans;
      };

      const wordSpans = processTextContent(child);
      child.innerHTML = "";
      wordSpans.forEach(s => child.appendChild(s));

      // group by visual lines (offsetTop)
      const lineGroups: HTMLSpanElement[][] = [];
      let currentLine: HTMLSpanElement[] = [];
      let currentTop: number | null = null;

      wordSpans.forEach(span => {
        if (span.classList.contains("br-element")) {
          if (currentLine.length) lineGroups.push(currentLine);
          lineGroups.push([span]);
          currentLine = [];
          currentTop = null;
          return;
        }
        const top = span.offsetTop;
        if (currentTop === null) currentTop = top;
        if (top !== currentTop) {
          if (currentLine.length) lineGroups.push(currentLine);
          currentLine = [span];
          currentTop = top;
        } else {
          currentLine.push(span);
        }
      });
      if (currentLine.length) lineGroups.push(currentLine);

      // rebuild with wrappers
      child.innerHTML = "";
      lineGroups.forEach(group => {
        const wrapper = document.createElement("div");
        wrapper.className = "line-wrapper";
        const brOnly = group.length === 1 && group[0].classList.contains("br-element");
        if (!brOnly) wrapper.style.overflow = "hidden";
        const lineDiv = document.createElement("div");
        lineDiv.className = "line";
        group.forEach(s => lineDiv.appendChild(s));
        wrapper.appendChild(lineDiv);
        child.appendChild(wrapper);
      });

      // animate
      const lineEls = child.querySelectorAll(".line");
      const triggerTarget = trigger
        ? (document.querySelector(trigger) as Element | null)
        : (triggerEl as Element | null);

             // Add ready class to show content
      container.classList.add("lineup-ready");

      gsap.fromTo(
        lineEls,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: animationDuration,
          delay: animationDelay,
          ease,
          stagger: 0.1,
          scrollTrigger: {
            trigger: triggerTarget ?? container,
            once,
            markers,
            start: startPosition,
          },
        }
      );

      // Store cleanup function
      const cleanup = () => {
        // kill only triggers created in this context
        ScrollTrigger.getAll().forEach(st => {
          if (st.trigger === (triggerTarget ?? container)) st.kill();
        });
        child.innerHTML = originalHTML;
        container.classList.remove("lineup-ready");

      };

      cleanupRef.current = cleanup;
      return cleanup;
    }, containerRef);

    return () => ctx.revert();
    // re-run when animation settings, permission, or reseed changes
  }, [
    isAllowed,
    animationDuration,
    animationDelay,
    ease,
    startPosition,
    once,
    trigger,
    markers,
    reseed, // This key dependency ensures re-run on resize/orientation changes
  ]);

  // When not allowed => return simple span
  if (!isAllowed) {
    return (
      <span>
        {/* {children} */}
      </span>
    );
  }

  // Otherwise run full animation logic
  return (
    <div ref={triggerRef} className={`lineup-wrapper ${className}`}>
      <div ref={containerRef} className="lineup-container">
        {children}
      </div>
    </div>
  );
};

export default LineUpAnim;