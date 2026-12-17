import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const getPreference = () => window.matchMedia(query).matches;
const getServerPreference = () => true;

function subscribe(onChange) {
    const preference = window.matchMedia(query);
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
}

export default function usePrefersReducedMotion() {
    return useSyncExternalStore(subscribe, getPreference, getServerPreference);
}
