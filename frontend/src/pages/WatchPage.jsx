/* eslint-disable react/prop-types */
import { useState, useEffect, useId, useMemo, useRef } from "react";
import { useParams, useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronDown, Star } from "lucide-react";
import { CaretDownIcon as ServerChevronDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import { XIcon as Close } from "@phosphor-icons/react/dist/csr/X";
import { CaretUpIcon as ChevronUp } from "@phosphor-icons/react/dist/csr/CaretUp";
import { SquaresFourIcon as Grid } from "@phosphor-icons/react/dist/csr/SquaresFour";
import { ListBulletsIcon as List } from "@phosphor-icons/react/dist/csr/ListBullets";
import { MagnifyingGlassIcon as Search } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import toast from "react-hot-toast";
import {
    getPlayerUrl,
    getTitle,
    imageUrl,
    tmdbFetch,
    tmdbGetSeason,
    VIDGOLD_ORIGIN,
    VIDQUEEN_ORIGIN,
    CINEZO_ORIGIN,
    VIDCINE_ORIGIN,
    VIDORA_ORIGIN,
    VIDSTUCK_ORIGIN,
    VIDSTUCK_BACKUP_ORIGIN,
    BINGR_ORIGIN,
} from "../utils/tmdb";
import { addToHistory, updateHistoryProgress, getHistory, getWatchedEpisodes } from "../utils/history";
import { WATCH_PROVIDERS } from "../utils/watchProviders";
import CardCue from "../components/CardCue";
// import { isAnime, fetchAnilistAnimeList, findBestAnilistMatch } from "../utils/anilist";
import "./watchPage.css";

const GOKU_CLOSE_TIP_KEY = "epicstream:goku-close-tip-seen";
const MOBILE_WATCH_LAYOUT = "(max-width: 768px), (hover: none) and (pointer: coarse)";

const RESUMABLE_PLAYER_ORIGINS = new Map([
    ["vidgold", VIDGOLD_ORIGIN],
    ["vidqueen", VIDQUEEN_ORIGIN],
]);

const URL_RESUME_PLAYER_ORIGINS = new Map([
    ["vidcine", VIDCINE_ORIGIN],
    ["vidora", VIDORA_ORIGIN],
]);

const VIDSTUCK_ORIGINS = [VIDSTUCK_ORIGIN, VIDSTUCK_BACKUP_ORIGIN, "https://www.vidstuck.cc"];
const RETIRED_WATCH_PROVIDERS = new Set(["cinemaos", "ninja", "peachify", "zen"]);

const getPositiveInt = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    } catch {
        return dateStr;
    }
};

const getProviderLabel = (provider) => {
    const labels = {
        atlantic: "Aqua(Fast-Server)",
        aqua: "Aqua(Fast-Server)",
        vidly: "Vidly(Fast/Multi)",
        zxc: "Titan(Fast/HD)",
        zen: "Zen(Fast-Server)",
        chillflix: "Chill(Best - Server)",
        chill: "Chill(Best - Server)",
        vidy: "Nova(Fast/HD)",
        bingr: "Bingr(Hot/Best)",
        vidstuck: "Star(Multi/Best)",
        star: "Star(Multi/Best)",
        modiplay: "Ashoka(Indian-Server)",
        vsembed: "Rocky(Fast-Server)",
        vidzee: "Neo(Multi/HD)",
        vidnest: "Optimus(Multi-Server)",
        vidlink: "Vortex(Single-Server)",
        viduki_multi: "Goku(Multi-Server)",
        nxsha: "Vayu(Best-Server)",
        vidlove: "Atlas(HD-Server)",
        vidbolt: "Eclipse(Multi-Server)",
        vidrift: "Rift(Best-Server)",
        rift: "Rift(Best-Server)",
        cinemaos: "Ninja(Fast/HD)",
        ninja: "Ninja(Fast/HD)",
        mapple: "Rogue(4k)",
        peachify: "Peach(HD/Multi)",
        vidfast: "Ghost(Fast/HD)",
    };
    return WATCH_PROVIDERS.find(({ id }) => id === provider)?.name ?? labels[provider] ?? provider;
};

const WatchPage = () => {
    const { type, id } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    const adsLegendId = useId();
    const gokuCloseTipId = useId();

    const mediaType = type === "tv" ? "tv" : "movie";
    const season = getPositiveInt(searchParams.get("season"), 1);
    const episode = getPositiveInt(searchParams.get("episode"), 1);

    const [details, setDetails] = useState(null);
    const [episodes, setEpisodes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFrameLoading, setIsFrameLoading] = useState(true);
    const [isEpisodesLoading, setIsEpisodesLoading] = useState(false);
    const [error, setError] = useState("");
    const [episodeQuery, setEpisodeQuery] = useState("");
    const [anilistId, setAnilistId] = useState(null);
    
    const [isSeasonMenuOpen, setIsSeasonMenuOpen] = useState(false);
    const [isProviderMenuOpen, setIsProviderMenuOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // View mode: 'detailed' (cards with thumbs) or 'list' (compact rows)
    const [viewMode, setViewMode] = useState("detailed");
    // Scroll tracking for showing/hiding the scrollbar
    const [isScrollingEpisodes, setIsScrollingEpisodes] = useState(false);
    const scrollTimeoutRef = useRef(null);
    // Timeout tracking for delaying marquee sliding animation
    const marqueeTimeoutRef = useRef(null);
    const initialSeasonRef = useRef(season);
    const initialEpisodeRef = useRef(episode);
    const iframeRef = useRef(null);
    const [watchedEpisodes, setWatchedEpisodes] = useState({});

    // Fetch watched episodes for this TV show
    useEffect(() => {
        if (id && mediaType === "tv") {
            setWatchedEpisodes(getWatchedEpisodes(Number(id)));
        }
    }, [id, mediaType]);

    const handleEpisodesScroll = () => {
        setIsScrollingEpisodes(true);
        if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
            setIsScrollingEpisodes(false);
        }, 1000); // Fade scrollbar out after 1 second of inactivity
    };

    useEffect(() => {
        return () => {
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
            if (marqueeTimeoutRef.current) {
                clearTimeout(marqueeTimeoutRef.current);
            }
        };
    }, []);

    // Marquee slide logic for long titles in List view on hover (delayed by 3 seconds)
    const handleRowMouseEnter = (event) => {
        // Clear any existing active timers to avoid multiple schedules
        if (marqueeTimeoutRef.current) {
            clearTimeout(marqueeTimeoutRef.current);
        }

        const target = event.currentTarget;

        // Schedule marquee to start only after 3 seconds of continuous hover
        marqueeTimeoutRef.current = setTimeout(() => {
            const titleEl = target.querySelector(".watch-sidebar-ep-row-title");
            const innerEl = target.querySelector(".watch-sidebar-ep-row-title-inner");
            if (!titleEl || !innerEl) return;

            const clientWidth = titleEl.clientWidth;
            const scrollWidth = innerEl.scrollWidth;

            if (scrollWidth > clientWidth) {
                const overflowAmount = scrollWidth - clientWidth;
                const speed = 30; // pixels per second
                const duration = overflowAmount / speed;

                titleEl.style.setProperty("--scroll-amount", `${overflowAmount}px`);
                titleEl.style.setProperty("--scroll-duration", `${duration}s`);
                titleEl.classList.add("has-overflow");
            }
        }, 3000); // 3-second delay
    };

    const handleRowMouseLeave = (event) => {
        // Cancel scheduled marquee if the user moves away before 3 seconds
        if (marqueeTimeoutRef.current) {
            clearTimeout(marqueeTimeoutRef.current);
        }

        const titleEl = event.currentTarget.querySelector(".watch-sidebar-ep-row-title");
        if (titleEl) {
            titleEl.classList.remove("has-overflow");
            titleEl.style.removeProperty("--scroll-amount");
            titleEl.style.removeProperty("--scroll-duration");
        }
    };

    // Default to the last used provider for this item, or default to "vidrift" as fallback
    const [selectedProvider, setSelectedProvider] = useState(() => {
        try {
            const historyItem = getHistory().find(h => h.id === Number(id));
            if (historyItem?.provider) {
                const found = WATCH_PROVIDERS.some(p => p.id === historyItem.provider);
                if (found) return historyItem.provider;
            }
        } catch (e) {
            console.error("Failed to parse history for provider:", e);
        }
        return "vidrift"; // Default to Rift (vidrift)
    });



    // Control bar visibility (fade out on inactivity)
    const [showOverlays, setShowOverlays] = useState(true);
    const overlayTimeoutRef = useRef(null);
    const [showGokuCloseTip, setShowGokuCloseTip] = useState(false);
    const gokuCloseTipSeen = useRef(false);
    const gokuCloseTipVisible = showGokuCloseTip && selectedProvider === "viduki_multi" && !isProviderMenuOpen && !isSidebarOpen;

    useEffect(() => {
        if (selectedProvider !== "viduki_multi") {
            setShowGokuCloseTip(false);
            return;
        }
        if (isProviderMenuOpen || isSidebarOpen) return;

        const mobileLayout = window.matchMedia(MOBILE_WATCH_LAYOUT);
        const updateTip = () => {
            if (!mobileLayout.matches) {
                setShowGokuCloseTip(false);
                return;
            }
            if (gokuCloseTipSeen.current) return;
            gokuCloseTipSeen.current = true;
            try {
                if (localStorage.getItem(GOKU_CLOSE_TIP_KEY)) return;
                localStorage.setItem(GOKU_CLOSE_TIP_KEY, "true");
            } catch {
                // Keep the in-memory flag when browser storage is unavailable.
            }
            setShowGokuCloseTip(true);
        };

        updateTip();
        mobileLayout.addEventListener("change", updateTip);
        return () => mobileLayout.removeEventListener("change", updateTip);
    }, [selectedProvider, isProviderMenuOpen, isSidebarOpen]);

    const resetOverlayTimeout = () => {
        setShowOverlays(true);
        if (overlayTimeoutRef.current) {
            clearTimeout(overlayTimeoutRef.current);
        }
        // Only trigger auto-fadeout if menus and sidebars are closed
        if (!isProviderMenuOpen && !isSidebarOpen) {
            overlayTimeoutRef.current = setTimeout(() => {
                setShowOverlays(false);
            }, 3000); // 3 seconds of inactivity
        }
    };

    // Re-trigger overlay timer when menu/sidebar state changes
    useEffect(() => {
        resetOverlayTimeout();
    }, [isProviderMenuOpen, isSidebarOpen]);

    // Handle mouse movement, touch starts, and fullscreen exit to show controls
    useEffect(() => {
        const handleInteraction = () => {
            resetOverlayTimeout();
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.mozFullScreenElement && !document.msFullscreenElement) {
                resetOverlayTimeout();
            }
        };

        window.addEventListener("mousemove", handleInteraction);
        window.addEventListener("touchstart", handleInteraction);
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
        document.addEventListener("mozfullscreenchange", handleFullscreenChange);
        document.addEventListener("MSFullscreenChange", handleFullscreenChange);

        return () => {
            window.removeEventListener("mousemove", handleInteraction);
            window.removeEventListener("touchstart", handleInteraction);
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
            document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
            document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
            document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
            if (overlayTimeoutRef.current) {
                clearTimeout(overlayTimeoutRef.current);
            }
        };
    }, [isProviderMenuOpen, isSidebarOpen]);

    useEffect(() => {
        if (isProviderMenuOpen) {
            const timer = setTimeout(() => {
                if (serverScrollRef.current) {
                    if (hasSavedScrollRef.current) {
                        serverScrollRef.current.scrollTop = serverScrollPositionRef.current;
                    } else {
                        const activeOption = serverScrollRef.current.querySelector(".watch-provider-option.active");
                        if (activeOption) {
                            activeOption.scrollIntoView({ block: "nearest", behavior: "auto" });
                        }
                        serverScrollPositionRef.current = serverScrollRef.current.scrollTop;
                        hasSavedScrollRef.current = true;
                    }
                }
            }, 60);
            return () => clearTimeout(timer);
        }
    }, [isProviderMenuOpen]);

    const providerMenuRef = useRef(null);
    const seasonMenuRef = useRef(null);
    const serverScrollRef = useRef(null);
    const serverScrollPositionRef = useRef(0);
    const hasSavedScrollRef = useRef(false);

    const scrollServers = (direction) => {
        if (serverScrollRef.current) {
            serverScrollRef.current.scrollBy({
                top: direction === "up" ? -80 : 80,
                behavior: "smooth"
            });
        }
    };


    const title = getTitle(details);

    const providersList = useMemo(() => {
        return WATCH_PROVIDERS;
    }, []);
    const providerConfig = providersList.find(({ id }) => id === selectedProvider);
    const playerSandbox = providerConfig?.sandbox === false
        ? undefined
        : "allow-scripts allow-same-origin allow-presentation allow-orientation-lock";
    
    const resumePlayerOrigin = RESUMABLE_PLAYER_ORIGINS.get(selectedProvider);
    const urlResumeOrigin = URL_RESUME_PLAYER_ORIGINS.get(selectedProvider);
    const progressPlayerOrigin = urlResumeOrigin ?? resumePlayerOrigin;
    const { playerUrl, startTime } = useMemo(() => {
        const historyItem = getHistory().find(h =>
            h.id === Number(id) && (!urlResumeOrigin || h.type === mediaType)
        );
        let progress = 0;
        if (mediaType === "tv") {
            if (historyItem && historyItem.season === season && historyItem.episode === episode) {
                progress = historyItem.currentTime || 0;
            }
        } else {
            if (historyItem) {
                progress = historyItem.currentTime || 0;
            }
        }
        const logoUrl = selectedProvider === "cinezo"
            ? new URL("/epicstream-logo.png", window.location.origin).href
            : "";
        return {
            playerUrl: getPlayerUrl(mediaType, id, season, episode, selectedProvider, progress, {}, anilistId, logoUrl),
            startTime: progress,
        };
    }, [episode, id, mediaType, season, selectedProvider, anilistId, urlResumeOrigin]);

    const seasonsList = useMemo(
        () => details?.seasons?.filter((item) => item.season_number > 0) || [],
        [details]
    );

    const currentSeason = seasonsList.find((item) => item.season_number === season);

    const filteredEpisodes = useMemo(() => {
        const query = episodeQuery.trim().toLowerCase();
        if (!query) return episodes;

        return episodes.filter((item) => (
            item.name?.toLowerCase().includes(query) ||
            String(item.episode_number).includes(query)
        ));
    }, [episodeQuery, episodes]);

    useEffect(() => {
        window.scrollTo(0, 0);
        setIsLoading(true);
        setError("");
        setDetails(null);
        setEpisodes([]);
        setEpisodeQuery("");

        // Set provider from history or default to vidrift immediately when id changes
        setAnilistId(null);
        const historyItem = getHistory().find(h => h.id === Number(id));
        const savedProvider = historyItem?.provider === "star" ? "vidstuck" : historyItem?.provider;
        setSelectedProvider(savedProvider && !RETIRED_WATCH_PROVIDERS.has(savedProvider) ? savedProvider : "vidrift");

        // Reset initial season and episode refs for the new title
        initialSeasonRef.current = getPositiveInt(searchParams.get("season"), 1);
        initialEpisodeRef.current = getPositiveInt(searchParams.get("episode"), 1);

        const fetchWatchData = async () => {
            try {
                const detailsData = await tmdbFetch(`/${mediaType}/${id}`);
                setDetails(detailsData);

                // Fetch AniList ID if it is anime (put to sleep for now)
                /*
                if (isAnime(detailsData)) {
                    const titleStr = detailsData.name || detailsData.title || detailsData.original_name || detailsData.original_title;
                    const yearStr = (detailsData.first_air_date || detailsData.release_date || "").split("-")[0];
                    const isMovieVal = mediaType === "movie";

                    try {
                        const animeList = await fetchAnilistAnimeList(titleStr);
                        const bestMatch = findBestAnilistMatch(animeList, titleStr, yearStr, isMovieVal);
                        if (bestMatch) {
                            setAnilistId(bestMatch.id);
                        }
                    } catch (animeErr) {
                        console.error("Failed to fetch AniList match:", animeErr);
                    }
                }
                */
            } catch (fetchError) {
                console.error("Error loading watch page:", fetchError);
                setError("Unable to load this title right now.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchWatchData();
    }, [id, mediaType]);

    useEffect(() => {
        if (mediaType !== "tv" || !id) return;

        const fetchEpisodes = async () => {
            setIsEpisodesLoading(true);
            try {
                const seasonData = await tmdbGetSeason(id, season);
                setEpisodes(seasonData.episodes || []);
            } finally {
                setIsEpisodesLoading(false);
            }
        };

        fetchEpisodes();
    }, [id, mediaType, season]);

    useEffect(() => {
        setIsFrameLoading(true);
    }, [playerUrl]);

    // Update document title
    useEffect(() => {
        if (!details) {
            document.title = "EpicStream";
            return undefined;
        }

        if (mediaType === "tv") {
            document.title = `${title} S${season}:E${episode} - EpicStream`;
        } else {
            document.title = `${title} - EpicStream`;
        }

        return () => {
            document.title = "EpicStream";
        };
    }, [details, episode, mediaType, season, title]);

    // Save history with provider details
    useEffect(() => {
        if (!details) return;
        addToHistory(details, mediaType, mediaType === "tv" ? season : null, mediaType === "tv" ? episode : null, selectedProvider);
        if (mediaType === "tv") {
            setWatchedEpisodes(getWatchedEpisodes(Number(id)));
        }
    }, [details, episode, mediaType, season, selectedProvider, id]);

    // Lock body scrolling
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        const originalPosition = document.body.style.position;
        const originalWidth = document.body.style.width;
        const originalHeight = document.body.style.height;

        document.body.style.overflow = "hidden";
        document.body.style.position = "fixed";
        document.body.style.width = "100%";
        document.body.style.height = "100%";

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.position = originalPosition;
            document.body.style.width = originalWidth;
            document.body.style.height = originalHeight;
        };
    }, []);

    // postMessage tracking
    useEffect(() => {
        const formatTime = (seconds) => {
            const h = Math.floor(seconds / 3600);
            const m = Math.floor((seconds % 3600) / 60);
            const s = Math.floor(seconds % 60);
            return [h, m, s]
                .map((value) => (value < 10 ? `0${value}` : `${value}`))
                .filter((value, index) => value !== "00" || index > 0)
                .join(":");
        };

        const handleMessage = (event) => {
            const trustedOrigins = [
                "https://atlantic.st",
                "https://vidly.pro",
                CINEZO_ORIGIN,
                "https://vidy.st",
                "https://vidlink.pro",
                "https://vidfast.pro",
                "https://vidfast.in",
                "https://vidfast.io",
                "https://vidfast.me",
                "https://vidfast.net",
                "https://vidfast.pm",
                "https://vidfast.xyz",
                "https://vidfast.vc",
                "https://vidfast.bz",
                "https://zxcstream.cc",
                "https://zxcstream.xyz",
                "https://vsembed.ru",
                "https://mapple.uk",
                "https://player.vidlove.cc",
                "https://vidlove.cc",
                "https://vidbolt.xyz",
                "https://nxsha.space",
                "https://peachify.top",
                "https://vidnest.fun",
                "https://player.vidzee.wtf",
                "https://www.viduki.net",
                "https://viduki.net",
                "https://vidcore.net",
                "https://vidup.to",
                "https://rozgarlelo.modiplay.xyz",
                "https://playapi.co",
                "https://www.chillflix.lol",
                "https://chillflix.lol",
                ...VIDSTUCK_ORIGINS,
                "https://embed.vidrift.in",
                "https://cinemaos.tech",
                BINGR_ORIGIN,
            ];

            if (event.origin !== progressPlayerOrigin && !trustedOrigins.includes(event.origin)) return;
            if (VIDSTUCK_ORIGINS.includes(event.origin) &&
                (selectedProvider !== "vidstuck" || event.source !== iframeRef.current?.contentWindow)) return;

            try {
                let data = event.data;
                if (typeof data === "string") data = JSON.parse(data);
                let playerState = data?.type === "PLAYER_EVENT" ? data.data : null;

                if (event.origin === CINEZO_ORIGIN) {
                    if (selectedProvider !== "cinezo" || event.source !== iframeRef.current?.contentWindow) return;
                    if (data?.type !== "WATCH_PROGRESS" || !data.data) return;

                    const { mediaId, mediaType: reportedType, season: reportedSeason, episode: reportedEpisode, eventType, currentTime, duration } = data.data;
                    const expectedId = mediaType === "tv" ? `show_${id}` : `movie_${id}`;
                    if (String(mediaId) !== expectedId && String(mediaId) !== id) return;
                    if (reportedType != null && reportedType !== mediaType) return;
                    if (mediaType === "tv" && (
                        (reportedSeason != null && Number(reportedSeason) !== season) ||
                        (reportedEpisode != null && Number(reportedEpisode) !== episode)
                    )) return;
                    if (!Number.isFinite(currentTime) || currentTime < 0 || !Number.isFinite(duration) || duration <= 0) return;

                    playerState = {
                        currentTime,
                        duration,
                        percentage: eventType === "ended"
                            ? 100
                            : Math.min(100, Math.round((currentTime / duration) * 100)),
                    };
                }

                if (event.origin === progressPlayerOrigin) {
                    if (event.source !== iframeRef.current?.contentWindow) return;
                    if (!playerState) return;
                    if (event.origin === VIDCINE_ORIGIN) {
                        if (Number(playerState.film) !== Number(id)) return;
                        if (mediaType === "movie" && (playerState.season != null || playerState.episode != null)) return;
                    } else if (Number(playerState.tmdbId) !== Number(id) || playerState.mediaType !== mediaType) {
                        return;
                    }
                    if (mediaType === "tv" && (Number(playerState.season) !== season || Number(playerState.episode) !== episode)) return;

                    const { event: playbackEvent, currentTime, duration } = playerState;
                    if (!Number.isFinite(currentTime) || currentTime < 0 || !Number.isFinite(duration) || duration <= 0) return;
                    playerState = {
                        currentTime,
                        duration,
                        percentage: playbackEvent === "ended"
                            ? 100
                            : Math.min(100, Math.round((currentTime / duration) * 100)),
                    };
                }

                if (event.origin === "https://embed.vidrift.in") {
                    if (data?.type === "vidrift:nextup-play") {
                        if (mediaType === "tv") {
                            const nextEp = data.episode !== undefined ? data.episode + 1 : episode + 1;
                            const nextSeason = data.season || season;
                            navigateToEpisode(nextEp, nextSeason);
                        }
                        return;
                    }

                    if (data?.type === "vidrift:progress" || data?.type === "vidrift:ended") {
                        const time = data.currentTime !== undefined ? data.currentTime : 0;
                        const duration = data.duration || 0;
                        let percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;
                        if (data.type === "vidrift:ended") percentage = 100;

                        playerState = {
                            currentTime: time,
                            time: time,
                            duration: duration,
                            percentage: percentage,
                            season: data.season ? Number(data.season) : undefined,
                            episode: data.episode ? Number(data.episode) : undefined,
                        };
                    }
                }

                if (event.origin === "https://www.viduki.net" || event.origin === "https://viduki.net") {
                    if (data?.type === "viduki:all-servers-failed") {
                        toast.error("Goku(Multi-Server) failed. Please switch to another server!");
                        return;
                    }
                }

                if (!playerState && (event.origin === "https://vidly.pro" || data?.type === "VIDLY_PLAYER_EVENT" || data?.type === "SYNC_HISTORY")) {
                    const vidlyData = data?.data || {};
                    const time = vidlyData.currentTime !== undefined ? vidlyData.currentTime : (vidlyData.watched !== undefined ? vidlyData.watched : 0);
                    const duration = vidlyData.duration || 0;
                    let percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;
                    if (vidlyData.event === "ended") percentage = 100;

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                        season: vidlyData.season ? Number(vidlyData.season) : (mediaType === "tv" ? season : undefined),
                        episode: vidlyData.episode ? Number(vidlyData.episode) : (mediaType === "tv" ? episode : undefined),
                    };
                }

                if (!playerState && VIDSTUCK_ORIGINS.includes(event.origin)) {
                    const time = data?.timestamp !== undefined ? data.timestamp : (data?.currentTime !== undefined ? data.currentTime : 0);
                    const duration = data?.duration || 0;
                    const percentage = data?.progress !== undefined ? data.progress : (duration > 0 ? Math.round((time / duration) * 100) : 0);

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage: percentage,
                        season: data?.season ? Number(data.season) : undefined,
                        episode: data?.episode ? Number(data.episode) : undefined,
                    };
                }

                if (playerState && (event.origin === "https://vidcore.net" || event.origin === "https://vidup.to" || event.origin === BINGR_ORIGIN)) {
                    if (mediaType === "tv") {
                        if (playerState.season === undefined) playerState.season = season;
                        if (playerState.episode === undefined) playerState.episode = episode;
                    }
                }

                if (playerState && event.origin === "https://vsembed.ru") {
                    const time = playerState.player_progress !== undefined ? playerState.player_progress : 0;
                    const duration = playerState.player_duration || 0;
                    const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;
                    const info = playerState.player_info || {};

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                        season: info.season ? Number(info.season) : undefined,
                        episode: info.episode ? Number(info.episode) : undefined,
                    };
                }

                if (event.origin === "https://cinemaos.tech" && data?.type === "MEDIA_DATA") {
                    try {
                        localStorage.setItem("cinemaosProgress", JSON.stringify(data.data));
                    } catch (e) {
                        console.error("Failed to save cinemaosProgress", e);
                    }
                }

                if (!playerState && (event.origin === "https://player.vidzee.wtf" || event.origin === "https://www.chillflix.lol" || event.origin === "https://chillflix.lol") && data?.type === "MEDIA_DATA") {
                    if (event.origin.includes("chillflix")) {
                        try {
                            localStorage.setItem("chillflixProgress", JSON.stringify(data.data));
                        } catch (e) {
                            console.error("Failed to save chillflixProgress", e);
                        }
                    }
                    const vidzeeData = data.data || {};
                    const currentMedia = vidzeeData[id] || vidzeeData;
                    if (currentMedia) {
                        if (mediaType === "tv") {
                            const epKey = `s${season}e${episode}`;
                            const epProgress = currentMedia.show_progress?.[epKey]?.progress || currentMedia.progress || {};
                            const time = epProgress.watched !== undefined ? epProgress.watched : 0;
                            const duration = epProgress.duration || 0;
                            const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                            playerState = {
                                currentTime: time,
                                time: time,
                                duration: duration,
                                percentage,
                                season: season,
                                episode: episode,
                            };
                        } else {
                            const progressData = currentMedia.progress || {};
                            const time = progressData.watched !== undefined ? progressData.watched : 0;
                            const duration = progressData.duration || 0;
                            const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                            playerState = {
                                currentTime: time,
                                time: time,
                                duration: duration,
                                percentage,
                            };
                        }
                    }
                }

                if (!playerState && (event.origin === "https://www.viduki.net" || event.origin === "https://viduki.net") && data?.type === "MEDIA_DATA") {
                    const vidukiData = data.data || {};
                    try {
                        localStorage.setItem("vidukinet-Progress", JSON.stringify(vidukiData));
                    } catch (e) {
                        console.error("Failed to save vidukinet-Progress", e);
                    }
                    const currentMedia = vidukiData[id] || vidukiData;
                    if (currentMedia) {
                        if (mediaType === "tv") {
                            const epKey = `s${season}e${episode}`;
                            const epProgress = currentMedia.show_progress?.[epKey]?.progress || currentMedia.progress || {};
                            const time = epProgress.watched !== undefined ? epProgress.watched : 0;
                            const duration = epProgress.duration || 0;
                            const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                            playerState = {
                                currentTime: time,
                                time: time,
                                duration: duration,
                                percentage,
                                season: season,
                                episode: episode,
                            };
                        } else {
                            const progressData = currentMedia.progress || {};
                            const time = progressData.watched !== undefined ? progressData.watched : 0;
                            const duration = progressData.duration || 0;
                            const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                            playerState = {
                                currentTime: time,
                                time: time,
                                duration: duration,
                                percentage,
                            };
                        }
                    }
                }

                if (!playerState && event.origin === "https://peachify.top" && data?.type === "PLAYER_EVENT") {
                    const peachData = data.data || {};
                    const time = peachData.currentTime !== undefined ? peachData.currentTime : 0;
                    const duration = peachData.duration || 0;
                    const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                        season: peachData.season ? Number(peachData.season) : undefined,
                        episode: peachData.episode ? Number(peachData.episode) : undefined,
                    };
                }

                if (!playerState && event.origin === "https://peachify.top" && data?.type === "MEDIA_DATA") {
                    const peachData = data.data || {};
                    const progressData = peachData.progress || {};
                    const time = progressData.watched !== undefined ? progressData.watched : 0;
                    const duration = progressData.duration || 0;
                    const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                        season: peachData.last_season_watched ? Number(peachData.last_season_watched) : undefined,
                        episode: peachData.last_episode_watched ? Number(peachData.last_episode_watched) : undefined,
                    };
                }

                if (!playerState && event.origin === "https://vidbolt.xyz" && (data?.type === "timeupdate" || data?.type === "ended")) {
                    const time = data.time !== undefined ? data.time : 0;
                    const duration = data.duration || 0;
                    const percentage = duration > 0 ? Math.round((time / duration) * 100) : (data.type === "ended" ? 100 : 0);

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                    };
                }

                if (!playerState && (event.origin === "https://player.vidlove.cc" || event.origin === "https://vidlove.cc") && (data?.type === "timeupdate" || data?.event === "timeupdate" || data?.event === "ended" || data?.type === "ended")) {
                    const time = data.currentTime !== undefined ? data.currentTime : (data.progress !== undefined ? data.progress : 0);
                    const duration = data.duration || 0;
                    const percentage = duration > 0 ? Math.round((time / duration) * 100) : (data.event === "ended" || data.type === "ended" ? 100 : 0);

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                        season: data.season,
                        episode: data.episode,
                    };
                }

                if (!playerState && data?.type && (data.type === "VIDEO_PROGRESS" || data.type === "VIDEO_NINETY_PERCENT" || data.type === "VIDEO_ENDED")) {
                    const payload = data.payload || {};
                    const time = payload.currentTime !== undefined ? payload.currentTime : payload.time;
                    const duration = payload.duration || 0;
                    let percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;
                    if (data.type === "VIDEO_NINETY_PERCENT") percentage = 90;
                    if (data.type === "VIDEO_ENDED") percentage = 100;

                    playerState = {
                        currentTime: time || 0,
                        time: time || 0,
                        duration: duration || 0,
                        percentage,
                    };
                }



                if (!playerState && event.origin === "https://vidnest.fun" && data?.type === "PLAYER_EVENT") {
                    const vidnestData = data.data || {};
                    const time = vidnestData.currentTime !== undefined ? vidnestData.currentTime : 0;
                    const duration = vidnestData.duration || 0;
                    const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                    playerState = {
                        currentTime: time,
                        time: time,
                        duration: duration,
                        percentage,
                    };
                }

                if (!playerState && event.origin === "https://vidnest.fun" && data?.type === "MEDIA_DATA") {
                    const vidnestData = data.data || {};
                    const currentMedia = vidnestData[id] || vidnestData;
                    if (currentMedia) {
                        if (mediaType === "tv") {
                            const epKey = `s${season}e${episode}`;
                            const epProgress = currentMedia.show_progress?.[epKey]?.progress || currentMedia.progress || {};
                            const time = epProgress.watched !== undefined ? epProgress.watched : 0;
                            const duration = epProgress.duration || 0;
                            const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                            playerState = {
                                currentTime: time,
                                time: time,
                                duration: duration,
                                percentage,
                                season: season,
                                episode: episode,
                            };
                        } else {
                            const progressData = currentMedia.progress || {};
                            const time = progressData.watched !== undefined ? progressData.watched : 0;
                            const duration = progressData.duration || 0;
                            const percentage = duration > 0 ? Math.round((time / duration) * 100) : 0;

                            playerState = {
                                currentTime: time,
                                time: time,
                                duration: duration,
                                percentage,
                            };
                        }
                    }
                }

                if (!playerState) {
                    playerState = data?.data || data;
                }

                if (!playerState || (playerState.time === undefined && playerState.currentTime === undefined)) {
                    return;
                }

                const time = playerState.time !== undefined ? playerState.time : playerState.currentTime;
                const duration = playerState.duration || 0;
                const percentage = playerState.percentage !== undefined ? playerState.percentage : (duration > 0 ? Math.round((time / duration) * 100) : 0);

                const extraData = {};
                if (playerState.season !== undefined) extraData.season = playerState.season;
                if (playerState.episode !== undefined) extraData.episode = playerState.episode;

                updateHistoryProgress(id, {
                    percentage,
                    currentTime: time,
                    duration,
                    timeStr: formatTime(time),
                    ...extraData
                });
            } catch {
                // Ignore errors
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [id, selectedProvider, mediaType, season, episode, progressPlayerOrigin]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (providerMenuRef.current && !providerMenuRef.current.contains(event.target)) {
                setIsProviderMenuOpen(false);
            }
            if (seasonMenuRef.current && !seasonMenuRef.current.contains(event.target)) {
                setIsSeasonMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
        };
    }, []);

    const navigateToEpisode = (episodeNumber, targetSeason = season) => {
        setSearchParams({
            season: String(targetSeason),
            episode: String(episodeNumber),
        }, { replace: true });
    };

    const handleSeasonChange = (seasonNumber) => {
        setEpisodeQuery("");
        setIsSeasonMenuOpen(false);
        navigateToEpisode(1, seasonNumber);
    };

    return (
        <div className="watch-page">
            {/* Transparent Interaction Overlay to capture mouse events above the iframe when controls are hidden */}
            <div 
                className="watch-interaction-overlay"
                style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 9998,
                    background: "transparent",
                    pointerEvents: showOverlays ? "none" : "auto"
                }}
                onMouseMove={resetOverlayTimeout}
                onClick={resetOverlayTimeout}
                onTouchStart={resetOverlayTimeout}
            />

            {/* Transparent backdrop to dismiss the provider dropdown when clicking/tapping anywhere outside the dropdown */}
            {isProviderMenuOpen && (
                <div 
                    className="watch-dropdown-backdrop"
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 9999,
                        background: "transparent"
                    }}
                    onClick={() => setIsProviderMenuOpen(false)}
                    onTouchStart={() => setIsProviderMenuOpen(false)}
                />
            )}

            {/* Safe Area Notch-aware floating Close Button */}
            <button
                onClick={() => {
                    if (location.key !== "default") {
                        navigate(-1);
                    } else {
                        navigate(`/${mediaType}/${id}`);
                    }
                }}
                aria-label="Close player"
                aria-describedby={gokuCloseTipVisible ? gokuCloseTipId : undefined}
                className={`watch-close-btn${showOverlays || gokuCloseTipVisible ? " visible" : ""}${selectedProvider === "viduki_multi" ? " watch-close-btn--middle-left" : ""}`}
            >
                <Close aria-hidden="true" size={24} />
            </button>

            {gokuCloseTipVisible && (
                <div className="watch-close-tip">
                    <p id={gokuCloseTipId}>Tap × to leave the player. It’s on the left to keep Goku’s fullscreen button clear in the top-left corner.</p>
                    <button type="button" onClick={() => {
                        setShowGokuCloseTip(false);
                        resetOverlayTimeout();
                    }}>Got it</button>
                </div>
            )}

            {/* Floating Top-Center Controls (Server Selector & Aspect Ratio Toggle) */}
            <div className={`watch-controls-top ${showOverlays ? "visible" : ""}`}>
                <div className="watch-provider-floating" ref={providerMenuRef}>
                    <button
                        type="button"
                        className="watch-provider-btn glass-secondary"
                        onClick={() => {
                            setIsProviderMenuOpen(prev => !prev);
                        }}
                        aria-expanded={isProviderMenuOpen}
                    >
                        <span>Server: {getProviderLabel(selectedProvider)}</span>
                        <ServerChevronDown
                            size={16}
                            aria-hidden="true"
                            style={{
                                transform: isProviderMenuOpen ? "rotate(180deg)" : "rotate(0)",
                                transition: "transform 0.2s ease",
                            }}
                        />
                    </button>

                    {isProviderMenuOpen && (
                        <div className="watch-provider-dropdown">
                            <button
                                type="button"
                                className="watch-provider-scroll-arrow top"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    scrollServers("up");
                                }}
                                aria-label="Scroll up"
                            >
                                <ChevronUp size={16} aria-hidden="true" />
                            </button>
                            <div 
                                className="watch-provider-scroll-container" 
                                ref={serverScrollRef}
                                onScroll={(e) => {
                                    serverScrollPositionRef.current = e.currentTarget.scrollTop;
                                }}
                            >
                                {providersList.map((provider) => (
                                    <button
                                        key={provider.id}
                                        type="button"
                                        className={`watch-provider-option ${selectedProvider === provider.id ? "active" : ""}`}
                                        aria-describedby={provider.ads ? adsLegendId : undefined}
                                        onClick={() => {
                                            setSelectedProvider(provider.id);
                                            setIsProviderMenuOpen(false);
                                        }}
                                    >
                                        <div className="watch-provider-name-wrapper">
                                            <span>{provider.name}</span>
                                            {provider.ads && (
                                                <WarningIcon size={16} weight="fill" className="server-ads-icon" aria-hidden="true" />
                                            )}
                                        </div>
                                        {provider.rec && <Star size={13} fill="var(--accent)" color="var(--accent)" className="server-rec-star" />}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                className="watch-provider-scroll-arrow bottom"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    scrollServers("down");
                                }}
                                aria-label="Scroll down"
                            >
                                <ServerChevronDown size={16} aria-hidden="true" />
                            </button>
                            <p id={adsLegendId} className="server-ads-legend">
                                <WarningIcon size={16} weight="fill" className="server-ads-icon" aria-hidden="true" />
                                <span>marked servers may show ads or pop-ups. Try Brave or an ad blocker.</span>
                            </p>
                        </div>
                    )}
                </div>


            </div>

            {/* Floating Right-Center Semicircle Sidebar Toggle Handle */}
            {mediaType === "tv" && (
                <button
                    type="button"
                    className={`watch-sidebar-toggle-btn ${showOverlays && !isSidebarOpen ? "visible" : ""}`}
                    onClick={() => setIsSidebarOpen(prev => !prev)}
                    aria-label="Toggle episode list"
                >
                    <ChevronLeft size={24} />
                </button>
            )}

            {/* Sidebar Drawer Backdrop Overlay */}
            {isSidebarOpen && mediaType === "tv" && (
                <div 
                    className="watch-sidebar-overlay"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Collapsible Slide-In Episodes Sidebar */}
            {mediaType === "tv" && (
                <aside className={`watch-sidebar-drawer ${isSidebarOpen ? "open" : ""}`}>
                    <div className="watch-sidebar-body">
                        {/* One-Line Episode controls at the very top */}
                        <div className="watch-sidebar-controls-wrapper">
                            <div className="watch-sidebar-controls-row">
                                {/* Search Filter input (first as requested) */}
                                <div className="watch-sidebar-filter">
                                    <Search size={16} aria-hidden="true" />
                                    <input
                                        type="text"
                                        value={episodeQuery}
                                        onChange={(e) => setEpisodeQuery(e.target.value)}
                                        placeholder="Filter episodes..."
                                    />
                                </div>

                                {/* Season Selector Dropdown (second as requested) */}
                                {seasonsList.length > 0 && (
                                    <div className="watch-season-menu-wrapper" ref={seasonMenuRef}>
                                        <button
                                            type="button"
                                            className="watch-season-menu-trigger"
                                            onClick={() => setIsSeasonMenuOpen(prev => !prev)}
                                        >
                                            <span>{currentSeason ? `Season ${currentSeason.season_number}` : `Season ${season}`}</span>
                                            <ChevronDown size={14} />
                                        </button>
                                        {isSeasonMenuOpen && (
                                            <div className="watch-season-menu-dropdown">
                                                {seasonsList.map((item) => (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        className={`watch-season-menu-option ${item.season_number === season ? "active" : ""}`}
                                                        onClick={() => handleSeasonChange(item.season_number)}
                                                    >
                                                        {item.name}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* View Mode Toggle Button (third as requested) */}
                                <button
                                    type="button"
                                    className="watch-sidebar-view-toggle"
                                    onClick={() => setViewMode(prev => prev === "detailed" ? "list" : "detailed")}
                                    title={viewMode === "detailed" ? "Compact View" : "Detailed View"}
                                >
                                    {viewMode === "detailed" ? <List size={16} aria-hidden="true" /> : <Grid size={16} aria-hidden="true" />}
                                </button>
                            </div>
                        </div>

                        {/* Scrollable Episodes List */}
                        <div 
                            className={`watch-sidebar-episodes ${isScrollingEpisodes ? "is-scrolling" : ""}`}
                            onScroll={handleEpisodesScroll}
                        >
                            {isEpisodesLoading ? (
                                <div className="watch-sidebar-status">
                                    <div className="watch-sidebar-spinner" />
                                    <span>Loading episodes...</span>
                                </div>
                            ) : filteredEpisodes.length > 0 ? (
                                filteredEpisodes.map((item) => {
                                    const isActive = item.episode_number === episode;
                                    const isWatched = !isActive && watchedEpisodes[season]?.[item.episode_number] === true;
                                    const hasStill = Boolean(item.still_path);
                                    return viewMode === "detailed" ? (
                                        /* Detailed View Card */
                                        <button
                                            key={item.id}
                                            type="button"
                                            className={`watch-sidebar-episode-card card-interaction ${isActive ? "active" : ""} ${isWatched ? "watched" : ""}`}
                                            onClick={() => {
                                                navigateToEpisode(item.episode_number);
                                                if (window.innerWidth < 768) {
                                                    setIsSidebarOpen(false);
                                                }
                                            }}
                                        >
                                            <div className="watch-sidebar-episode-thumb card-artwork">
                                                <img
                                                    src={imageUrl(item.still_path || details?.still_path || details?.backdrop_path || details?.poster_path, "w300", "/hero.png")}
                                                    alt=""
                                                    loading="lazy"
                                                    className={!hasStill ? "fallback-thumb-img" : ""}
                                                />
                                                {!hasStill && <div className="fallback-thumb-gradient" />}
                                                <CardCue action="play" />
                                                {isWatched && (
                                                    <div className="watched-badge" title="Watched">
                                                        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                            <circle cx="12" cy="12" r="3" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <span className="watch-sidebar-ep-badge">{item.episode_number}</span>
                                            </div>
                                            <div className="watch-sidebar-episode-info">
                                                <strong className={!hasStill ? "fallback-ep-title" : ""}>{item.name || `Episode ${item.episode_number}`}</strong>
                                                <p>{item.overview || "No description available."}</p>
                                                <small>{formatDate(item.air_date)}</small>
                                            </div>
                                        </button>
                                    ) : (
                                        /* Compact List View Row */
                                        <button
                                            key={item.id}
                                            type="button"
                                            className={`watch-sidebar-episode-row ${item.episode_number === episode ? "active" : ""} ${isWatched ? "watched" : ""}`}
                                            onMouseEnter={handleRowMouseEnter}
                                            onMouseLeave={handleRowMouseLeave}
                                            onClick={() => {
                                                navigateToEpisode(item.episode_number);
                                                if (window.innerWidth < 768) {
                                                    setIsSidebarOpen(false);
                                                }
                                            }}
                                        >
                                            <span className="watch-sidebar-ep-row-number">{item.episode_number}</span>
                                            <span className="watch-sidebar-ep-row-title">
                                                <span className="watch-sidebar-ep-row-title-inner">
                                                    {item.name || `Episode ${item.episode_number}`}
                                                </span>
                                            </span>
                                            {isWatched && (
                                                <span className="watch-sidebar-ep-row-watched" title="Watched" style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", color: "var(--accent)" }}>
                                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                        <circle cx="12" cy="12" r="3" />
                                                    </svg>
                                                </span>
                                            )}
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="watch-sidebar-status">
                                    <span>No matching episodes.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            )}

            {/* Enforce 16:9 Aspect Ratio Container for the Player and its Loaders */}
            <div className="watch-player-container">
                {/* Spinner loader state when changing source */}
                {(isLoading || error) && (
                    <div className="watch-state" style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 4,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "18px",
                        padding: "24px",
                        background: "rgba(4, 5, 6, 0.88)",
                        color: "#fff",
                        textAlign: "center"
                    }}>
                        {!error && <div className="watch-spinner" />}
                        <strong>{error || "Preparing player..."}</strong>
                    </div>
                )}

                {!isLoading && !error && (
                    <>
                        {isFrameLoading && (
                            <div className="watch-state floating" style={{
                                position: "absolute",
                                inset: 0,
                                zIndex: 4,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "18px",
                                padding: "24px",
                                background: "rgba(4, 5, 6, 0.54)",
                                color: "#fff",
                                textAlign: "center",
                                pointerEvents: "none"
                            }}>
                                <div className="watch-spinner" />
                                <strong>Loading stream...</strong>
                            </div>
                        )}
                        <iframe
                            ref={iframeRef}
                            key={playerUrl}
                            src={playerUrl}
                            className="watch-player-iframe"
                            scrolling="no"
                            frameBorder="0"
                            sandbox={playerSandbox}
                            allowFullScreen
                            allow="autoplay; encrypted-media; picture-in-picture; web-share; fullscreen *; accelerometer; gyroscope; clipboard-write; screen-wake-lock"
                            title="EpicStream Video Player"
                            onLoad={(event) => {
                                setIsFrameLoading(false);
                                if (resumePlayerOrigin && startTime > 0) {
                                    event.currentTarget.contentWindow?.postMessage(
                                        { type: "SET_TIME", time: startTime },
                                        resumePlayerOrigin
                                    );
                                }
                                if (selectedProvider === "vidrift" || selectedProvider === "rift") {
                                    try {
                                        const historyItem = getHistory().find(h => h.id === Number(id));
                                        const savedTime = historyItem?.currentTime || 0;
                                        if (savedTime > 0) {
                                            iframeRef.current?.contentWindow?.postMessage(
                                                { type: "vidrift:resume", currentTime: Math.round(savedTime) },
                                                "https://embed.vidrift.in"
                                            );
                                        }
                                        if (mediaType === "tv") {
                                            iframeRef.current?.contentWindow?.postMessage(
                                                { type: "vidrift:nextup-info", next: { season, episode: episode + 1 } },
                                                "https://embed.vidrift.in"
                                            );
                                        }
                                    } catch (e) {
                                        console.error("Failed to post message to vidrift", e);
                                    }
                                }
                                if (selectedProvider === "bingr") {
                                    try {
                                        const historyItem = getHistory().find(h => h.id === Number(id));
                                        const savedTime = historyItem?.currentTime || 0;
                                        if (savedTime > 0) {
                                            iframeRef.current?.contentWindow?.postMessage(
                                                { command: "seek", time: Math.round(savedTime) },
                                                "*"
                                            );
                                        }
                                    } catch (e) {
                                        console.error("Failed to post message to bingr", e);
                                    }
                                }
                            }}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default WatchPage;
