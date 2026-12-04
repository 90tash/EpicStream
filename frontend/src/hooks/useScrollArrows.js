import { useLayoutEffect, useState } from "react";

const EDGE_TOLERANCE = 1;

export default function useScrollArrows(itemCount, pageFraction = 1) {
    const [slider, ref] = useState(null);
    const [edges, setEdges] = useState({ left: false, right: false });

    useLayoutEffect(() => {
        if (!slider) return;

        const updateEdges = () => {
            const { scrollLeft, scrollWidth, clientWidth } = slider;
            const maxScroll = scrollWidth - clientWidth;
            const hasOverflow = clientWidth > 0 && maxScroll > EDGE_TOLERANCE;
            const left = hasOverflow && scrollLeft > EDGE_TOLERANCE;
            const right = hasOverflow && maxScroll - scrollLeft > EDGE_TOLERANCE;
            setEdges((previous) => previous.left === left && previous.right === right ? previous : { left, right });
        };

        const observer = new ResizeObserver(updateEdges);
        observer.observe(slider);
        slider.addEventListener("scroll", updateEdges, { passive: true });
        updateEdges();

        return () => {
            observer.disconnect();
            slider.removeEventListener("scroll", updateEdges);
        };
    }, [slider, itemCount]);

    const scroll = (direction) => {
        if (!slider) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        slider.scrollBy({
            left: direction * slider.clientWidth * pageFraction,
            behavior: reduceMotion ? "instant" : "smooth",
        });
    };

    return { ref, slider, edges, scroll };
}
