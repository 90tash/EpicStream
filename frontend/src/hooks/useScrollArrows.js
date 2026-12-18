import { useLayoutEffect, useState } from "react";

const EDGE_TOLERANCE = 1;

function getScrollEdges(offset, scrollSize, clientSize) {
    const maxScroll = scrollSize - clientSize;
    const hasOverflow = clientSize > 0 && maxScroll > EDGE_TOLERANCE;
    return [hasOverflow && offset > EDGE_TOLERANCE, hasOverflow && maxScroll - offset > EDGE_TOLERANCE];
}

export default function useScrollArrows(itemCount, pageFraction = 1, { trackVertical = false } = {}) {
    const [slider, ref] = useState(null);
    const [edges, setEdges] = useState({ left: false, right: false, top: false, bottom: false });

    useLayoutEffect(() => {
        if (!slider) return;

        const updateEdges = () => {
            const [left, right] = getScrollEdges(slider.scrollLeft, slider.scrollWidth, slider.clientWidth);
            const [top, bottom] = trackVertical
                ? getScrollEdges(slider.scrollTop, slider.scrollHeight, slider.clientHeight)
                : [false, false];
            setEdges((previous) => (
                previous.left === left && previous.right === right && previous.top === top && previous.bottom === bottom
                    ? previous
                    : { left, right, top, bottom }
            ));
        };

        const observer = new ResizeObserver(updateEdges);
        observer.observe(slider);
        slider.addEventListener("scroll", updateEdges, { passive: true });
        updateEdges();

        return () => {
            observer.disconnect();
            slider.removeEventListener("scroll", updateEdges);
        };
    }, [slider, itemCount, trackVertical]);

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
