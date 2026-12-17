/* eslint-disable react/prop-types */
import { useState, useCallback, useEffect, useId, useLayoutEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import ChevronLeft from "@wonder-design/icons-react/icons/chevron-left";
import ChevronRight from "@wonder-design/icons-react/icons/chevron-right";
import useScrollArrows from "../hooks/useScrollArrows";
import { fetchNetworkCatalogPage } from "../utils/networkCatalog";
import MediaCard from "./MediaCard";
import Skeleton from "./arc/skeleton/skeleton";
import { ProgressiveBlur } from "./ui/progressive-blur";
import "./networkBrowse.css";

// Networks configuration with official TMDB provider logos
const NETWORKS = [
    {
        id: "netflix",
        accent: "#E50914",
        name: "Netflix",
        providerId: 8,
        watchRegion: "IN",
        logo: "/networks/netflix.png"
    },
    {
        id: "amazon",
        accent: "#00A8E1",
        name: "Amazon Prime",
        providerId: 119,
        watchRegion: "IN",
        logo: "/networks/amazon.png"
    },
    {
        id: "jiohotstar",
        accent: "#BF79FF",
        name: "JioHotstar",
        providerId: 2336,
        watchRegion: "IN",
        logo: "/networks/jiohotstar.png"
    },
    {
        id: "zee5",
        accent: "#AA6EF0",
        name: "Zee5",
        providerId: 232,
        watchRegion: "IN",
        logo: "/networks/zee5.png"
    },
    {
        id: "sonyliv",
        accent: "#F7B840",
        name: "Sony LIV",
        providerId: 237,
        watchRegion: "IN",
        logo: "/networks/sonyliv.png"
    },
    {
        id: "disney",
        accent: "#4CC3FF",
        name: "Disney+",
        providerId: 337,
        watchRegion: "US",
        logo: "/networks/disney.png"
    },
    {
        id: "apple",
        accent: "#FFFFFF",
        name: "Apple TV+",
        providerId: 350,
        watchRegion: "IN",
        logo: "/networks/apple.png"
    },
    {
        id: "hulu",
        accent: "#1CE783",
        name: "Hulu",
        providerId: 15,
        watchRegion: "US",
        logo: "/networks/hulu.png"
    },
    {
        id: "hbomax",
        accent: "#A879FF",
        name: "HBO Max",
        providerId: 1899,
        watchRegion: "US",
        logo: "/networks/hbomax.png"
    },
    {
        id: "paramount",
        accent: "#4D8EFF",
        name: "Paramount+",
        providerId: 531,
        watchRegion: "US",
        logo: "/networks/paramount.png"
    },
    {
        id: "peacock",
        accent: "#FFD24C",
        name: "Peacock",
        providerId: 386,
        watchRegion: "US",
        logo: "/networks/peacock.png"
    },
    {
        id: "crunchyroll",
        accent: "#FF7A25",
        name: "Crunchyroll",
        providerId: 283,
        watchRegion: "US",
        logo: "/networks/crunchyroll.png"
    }
];

// Bundled TMDB genre IDs keep the picker available without a separate API request.
const GENRES = new Map([
    ["Action", { movie: 28, tv: 10759 }],
    ["Action & Adventure", { movie: "28|12", tv: 10759 }],
    ["Adventure", { movie: 12, tv: 10759 }],
    ["Animation", { movie: 16, tv: 16 }],
    ["Comedy", { movie: 35, tv: 35 }],
    ["Crime", { movie: 80, tv: 80 }],
    ["Documentary", { movie: 99, tv: 99 }],
    ["Drama", { movie: 18, tv: 18 }],
    ["Family", { movie: 10751, tv: 10751 }],
    ["Fantasy", { movie: 14, tv: 10765 }],
    ["History", { movie: 36 }],
    ["Horror", { movie: 27 }],
    ["Kids", { tv: 10762 }],
    ["Music", { movie: 10402 }],
    ["Mystery", { movie: 9648, tv: 9648 }],
    ["News", { tv: 10763 }],
    ["Reality", { tv: 10764 }],
    ["Romance", { movie: 10749 }],
    ["Sci-Fi & Fantasy", { movie: "878|14", tv: 10765 }],
    ["Science Fiction", { movie: 878, tv: 10765 }],
    ["Soap", { tv: 10766 }],
    ["Talk", { tv: 10767 }],
    ["Thriller", { movie: 53 }],
    ["TV Movie", { movie: 10770 }],
    ["War", { movie: 10752, tv: 10768 }],
    ["War & Politics", { movie: 10752, tv: 10768 }],
    ["Western", { movie: 37, tv: 37 }]
]);

function useNetworkCatalog(network, type, genreId) {
    const [page, setPage] = useState(1);
    const [attempt, setAttempt] = useState(0);
    const [catalog, setCatalog] = useState({ items: [], page: 0, totalPages: 0 });
    const [hasError, setHasError] = useState(false);
    const loading = !hasError && catalog.page !== page;

    useEffect(() => {
        if (genreId === null) return;
        const controller = new AbortController();
        fetchNetworkCatalogPage(network, type, genreId, page, controller.signal).then(({ results, total_pages }) => {
            if (controller.signal.aborted) return;
            setCatalog((previous) => {
                const items = new Map(previous.items.map((item) => [item.id, item]));
                for (const item of results) items.set(item.id, { ...item, media_type: type });
                return { items: [...items.values()], page, totalPages: Math.min(total_pages, 500) };
            });
        }).catch(() => {
            if (!controller.signal.aborted) setHasError(true);
        });
        return () => controller.abort();
    }, [network, type, genreId, page, attempt]);

    const loadNextPage = useCallback(() => setPage(page + 1), [page]);

    return {
        items: catalog.items,
        loading: genreId !== null && loading,
        hasError,
        unavailable: genreId === null,
        retry: () => {
            setHasError(false);
            setAttempt((count) => count + 1);
        },
        loadMore: !loading && !hasError && catalog.page < catalog.totalPages
            ? loadNextPage
            : undefined
    };
}

function NetworkLoadingPosters({ label }) {
    const stripRef = useRef(null);
    const [slotCount, setSlotCount] = useState(1);

    useLayoutEffect(() => {
        const strip = stripRef.current;
        const firstCard = strip.firstElementChild;
        const updateSlotCount = () => {
            const cardWidth = firstCard.getBoundingClientRect().width;
            if (!cardWidth) return;
            const gap = Number.parseFloat(getComputedStyle(strip).columnGap) || 0;
            setSlotCount(Math.max(1, Math.ceil(strip.clientWidth / (cardWidth + gap))));
        };

        updateSlotCount();
        const observer = new ResizeObserver(updateSlotCount);
        observer.observe(strip);
        observer.observe(firstCard);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="network-loading-posters" role="status" aria-label={`Loading ${label.toLowerCase()} titles`}>
            <div ref={stripRef} className="browse-slider network-loading-poster-strip" aria-hidden="true">
                {Array.from({ length: slotCount }, (_, slot) => <Skeleton key={slot} lines={1} variant="poster" />)}
            </div>
        </div>
    );
}

function NetworkRow({ label, network, catalog, cardActions }) {
    const headingId = useId();
    const sliderId = useId();
    const { items, loading, hasError, unavailable, retry, loadMore } = catalog;
    const { ref: sliderRef, slider, edges, scroll: scrollRow } = useScrollArrows(items.length);

    useEffect(() => {
        const lastCard = slider?.lastElementChild;
        if (!loadMore || !lastCard) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            loadMore();
        }, { root: slider, rootMargin: "0px 120px 0px 0px" });
        observer.observe(lastCard);
        return () => observer.disconnect();
    }, [slider, items.length, loadMore]);

    return (
        <section className="network-catalog" aria-labelledby={headingId}>
            <div className="network-catalog-heading">
                <h2 id={headingId} className="section-title">{label} on <span style={{ color: network.accent }}>{network.name}</span></h2>
                {items.length > 0 && (
                    <div className="slider-nav-arrows">
                        <button type="button" className="nav-arrow-btn" aria-controls={sliderId}
                            aria-label={`Scroll ${label} left`} disabled={!edges.left} onClick={() => scrollRow(-1)}>
                            <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <button type="button" className="nav-arrow-btn" aria-controls={sliderId}
                            aria-label={`Scroll ${label} right`} disabled={!edges.right} onClick={() => scrollRow(1)}>
                            <ChevronRight size={16} aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>
            {items.length > 0 && (
                <div className="slider-wrapper network-slider-wrapper">
                    <div id={sliderId} className="browse-slider network-results" ref={sliderRef} tabIndex={0} aria-labelledby={headingId}>
                        {items.map((item) => <MediaCard key={`${item.media_type}/${item.id}`} item={item} {...cardActions} />)}
                    </div>
                </div>
            )}
            {loading ? (
                items.length === 0 ? (
                    <NetworkLoadingPosters label={label} />
                ) : <p className="network-empty-message" role="status">Loading titles…</p>
            ) : hasError ? (
                <div className="network-catalog-actions">
                    <p role="status">Could not load titles.</p>
                    <button type="button" className="network-clear-btn" onClick={retry}>Try again</button>
                </div>
            ) : items.length === 0 && loadMore ? (
                <button type="button" className="network-clear-btn" onClick={loadMore}>Check more {label.toLowerCase()}</button>
            ) : (unavailable || items.length === 0) && (
                <p className="network-empty-message">No titles found for this selection.</p>
            )}
        </section>
    );
}

function NetworkRows({ network, genre, cardActions }) {
    const movies = useNetworkCatalog(network, "movie", genre ? genre.movie ?? null : undefined);
    const shows = useNetworkCatalog(network, "tv", genre ? genre.tv ?? null : undefined);
    const popular = {
        items: [...movies.items.slice(0, 20), ...shows.items.slice(0, 20)]
            .sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 20),
        loading: (movies.loading || shows.loading) && movies.items.length + shows.items.length === 0,
        hasError: (movies.hasError || shows.hasError) && movies.items.length + shows.items.length === 0,
        retry: () => {
            if (movies.hasError) movies.retry();
            if (shows.hasError) shows.retry();
        }
    };

    return (
        <>
            <NetworkRow label="Popular" network={network} catalog={popular} cardActions={cardActions} />
            <NetworkRow label="Movies" network={network} catalog={movies} cardActions={cardActions} />
            <NetworkRow label="Shows" network={network} catalog={shows} cardActions={cardActions} />
        </>
    );
}

function NetworkGenrePicker({ value, onChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const menuId = useId();
    const options = ["", ...GENRES.keys()];

    useEffect(() => {
        if (!isOpen) return;
        const container = containerRef.current;
        container.querySelector('[aria-checked="true"]')?.focus();
        const handleOutsidePress = (event) => {
            if (!container.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener("pointerdown", handleOutsidePress);
        return () => document.removeEventListener("pointerdown", handleOutsidePress);
    }, [isOpen]);

    const closeAndFocus = () => {
        setIsOpen(false);
        triggerRef.current.focus();
    };

    const handleMenuKeys = (event) => {
        const { key } = event;
        if (key === "Escape") {
            event.preventDefault();
            closeAndFocus();
            return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
        event.preventDefault();
        const items = [...event.currentTarget.querySelectorAll('[role="menuitemradio"]')];
        const current = items.indexOf(document.activeElement);
        if (key === "Home") items[0]?.focus();
        else if (key === "End") items.at(-1)?.focus();
        else items[(current + (key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    };

    return (
        <div className="network-genre-filter">
            <span>Genre</span>
            <div className="custom-season-dropdown network-genre-dropdown" ref={containerRef} onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
            }}>
                <button type="button" className="season-dropdown-trigger" ref={triggerRef}
                    aria-label={`Genre, ${value || "All genres"}`} aria-haspopup="menu"
                    aria-controls={isOpen ? menuId : undefined} aria-expanded={isOpen}
                    onClick={() => setIsOpen((open) => !open)}
                    onKeyDown={(event) => {
                        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                            event.preventDefault();
                            setIsOpen(true);
                        }
                    }}>
                    <span className="season-trigger-text">{value || "All genres"}</span>
                    <ChevronDown size={16} aria-hidden="true" />
                </button>
                {isOpen && (
                    <div id={menuId} role="menu" aria-label="Genre" className="season-dropdown-menu" onKeyDown={handleMenuKeys}>
                        <div className="dropdown-options" role="presentation">
                            {options.map((option) => (
                                <button key={option} type="button" role="menuitemradio" tabIndex={-1}
                                    aria-checked={value === option} className={`season-option${value === option ? " active" : ""}`}
                                    onClick={() => {
                                        onChange(option);
                                        closeAndFocus();
                                    }}>
                                    <span className="season-option-text">{option || "All genres"}</span>
                                    {value === option && <span className="active-dot" aria-hidden="true" />}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

const NetworkBrowse = (cardActions) => {
    const [params, setParams] = useSearchParams();
    const { ref: pickerRef, edges: pickerEdges, scroll: scrollPicker } = useScrollArrows(NETWORKS.length);
    const pickerId = useId();
    const selectedNetwork = NETWORKS.find((network) => network.id === params.get("network")) ?? NETWORKS[0];
    const genreParam = params.get("genre");
    const selectedGenre = GENRES.has(genreParam) ? genreParam : "";

    const handleSelectNetwork = (network) => {
        if (selectedNetwork === network) return;
        const next = new URLSearchParams(params);
        next.set("network", network.id);
        setParams(next, { preventScrollReset: true });
    };

    const handleSelectGenre = (value) => {
        const next = new URLSearchParams(params);
        if (value) next.set("genre", value);
        else next.delete("genre");
        setParams(next, { preventScrollReset: true });
    };

    return (
        <section className="network-browse-wrapper">
            <div className="network-browse-section">
                <div className="network-picker-heading">
                    <h1>Browse by Network</h1>
                    <div className="slider-nav-arrows network-picker-arrows">
                        <button type="button" className="nav-arrow-btn" aria-controls={pickerId}
                            aria-label="Scroll networks left" disabled={!pickerEdges.left} onClick={() => scrollPicker(-1)}>
                            <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <button type="button" className="nav-arrow-btn" aria-controls={pickerId}
                            aria-label="Scroll networks right" disabled={!pickerEdges.right} onClick={() => scrollPicker(1)}>
                            <ChevronRight size={16} aria-hidden="true" />
                        </button>
                    </div>
                </div>
                <div className="network-picker-frame">
                    <div className="network-picker" id={pickerId} ref={pickerRef}>
                        {NETWORKS.map((network) => {
                            const isSelected = selectedNetwork === network;
                            return (
                                <button
                                    key={network.id}
                                    type="button"
                                    className={`network-item card-interaction ${isSelected ? "selected" : ""}`}
                                    style={{ "--network-accent": network.accent }}
                                    aria-pressed={isSelected}
                                    onClick={() => handleSelectNetwork(network)}
                                >
                                    <div className={`network-icon-box card-artwork network-${network.id}`}>
                                        <img
                                            src={network.logo}
                                            alt=""
                                            className="network-logo-img"
                                            loading="lazy"
                                            draggable="false"
                                        />
                                    </div>
                                    <span className="network-label">{network.name}</span>
                                </button>
                            );
                        })}
                    </div>
                    {pickerEdges.right && (
                        <ProgressiveBlur
                            className="network-picker-trailing-blur"
                            height="100%"
                            blurLevels={[0.35, 0.6, 0.9, 1.3, 1.8, 2.4, 3.2, 4.2]}
                        />
                    )}
                </div>
            </div>

            <NetworkGenrePicker value={selectedGenre} onChange={handleSelectGenre} />
            <NetworkRows key={`${selectedNetwork.id}/${selectedGenre}`}
                network={selectedNetwork} genre={GENRES.get(selectedGenre)} cardActions={cardActions} />
            <p className="network-empty-message">
                Streaming availability for {selectedNetwork.watchRegion === "IN" ? "India" : "the US"} provided by <a href="https://www.justwatch.com/">JustWatch</a>.
            </p>
        </section>
    );
};

export default NetworkBrowse;
