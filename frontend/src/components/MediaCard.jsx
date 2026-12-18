/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Plus, Film, Bookmark } from "lucide-react";
import { PlayIcon as Play } from "@phosphor-icons/react/dist/csr/Play";
import { InfoIcon as Info } from "@phosphor-icons/react/dist/csr/Info";
import { EyeIcon as Eye } from "@phosphor-icons/react/dist/csr/Eye";
import toast from "react-hot-toast";
import RankRibbon from "./RankRibbon";
import { useCustomListsStore } from "../stores/customLists";
import { useWatchlistStore } from "../stores/watchlist";
import { getMediaType, getTitle, getYear, getRating, formatMediaType, getStatusLabel, getReleaseCountdownInfo, imageUrl } from "../utils/tmdb";
import { addToHistory, hasWatchedTitle, removeFromHistory } from "../utils/history";
import "./mediaCard.css";

export default function MediaCard({ item, mediaType, position, rankLabel, className = "", openDetails, openWatch, onAddToList, onWatchTrailer, activeListItem }) {
    const type = mediaType || getMediaType(item);
    const title = getTitle(item);
    const year = getYear(item);
    const rating = getRating(item);
    const statusLabel = getStatusLabel(item);
    const countdownInfo = getReleaseCountdownInfo(item.release_date || item.first_air_date);
    const isUpcoming = statusLabel?.text === "Upcoming" || !!countdownInfo?.isFuture;
    const isListOpen = activeListItem?.id === item.id && getMediaType(activeListItem) === type;
    const itemId = Number(item.id);
    const inWatchlist = useWatchlistStore(state => state.isItemInList(itemId));
    const inCustomList = useCustomListsStore(state =>
        state.customLists.some(list => list.items.some(listItem => listItem.id === itemId))
    );
    const isSaved = inWatchlist || inCustomList;
    const listActionLabel = isSaved ? "Manage Saved Lists" : "Add to List";

    const navigate = useNavigate();
    const [isWatched, setIsWatched] = useState(() => hasWatchedTitle(item.id));
    const [isMobileActive, setIsMobileActive] = useState(false);
    const cardRef = useRef(null);

    const handlePlay = (e) => {
        e.stopPropagation();
        if (isUpcoming) {
            if (onWatchTrailer) {
                onWatchTrailer(item);
            } else {
                toast("Trailer not available yet", { icon: "🎬" });
            }
            return;
        }
        if (openWatch) {
            openWatch(item);
            return;
        }
        addToHistory(item, type, type === "tv" ? 1 : null, type === "tv" ? 1 : null);
        navigate(`/watch/${type}/${item.id}${type === "tv" ? "?season=1&episode=1" : ""}`);
    };

    const handleWatched = (e) => {
        e.stopPropagation();
        if (isWatched) {
            removeFromHistory(item.id);
            setIsWatched(false);
            toast.success("Removed from watched");
        } else {
            addToHistory(item, type, type === "tv" ? 1 : null, type === "tv" ? 1 : null);
            setIsWatched(true);
            toast.success("Marked as watched");
        }
    };

    useEffect(() => {
        if (!isListOpen) {
            setIsMobileActive(false);
        }
    }, [isListOpen]);

    useEffect(() => {
        if (!isMobileActive) return;
        const handleOutsideClick = (e) => {
            if (cardRef.current && cardRef.current.contains(e.target)) return;
            setIsMobileActive(false);
        };
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, [isMobileActive]);

    const handleCardClick = (e) => {
        if (e.detail > 0 && window.innerWidth <= 768) {
            if (!isMobileActive) {
                e.preventDefault();
                setIsMobileActive(true);
                return;
            }
        }
        openDetails(item);
    };

    const isCardActive = isMobileActive || isListOpen;
    const artwork = item.poster_path || item.backdrop_path;

    return (
        <article
            ref={cardRef}
            className={`browse-card media-card card-interaction ${className}${position ? " top-ten-card" : ""}${isCardActive ? " mobile-active" : ""}`}
            onClick={handleCardClick}
        >
            {position && <RankRibbon position={position} label={rankLabel} />}
            <button type="button" className="card-img-wrapper card-artwork media-card-poster" aria-label={`Details for ${title}`}>
                {artwork ? (
                    <img src={imageUrl(artwork, "w500")} alt="" loading="lazy" />
                ) : (
                    <span className="media-card-poster-placeholder"><Film aria-hidden="true" /></span>
                )}
                {statusLabel && (
                    <span className={`card-status-badge ${statusLabel.className}`}>
                        {statusLabel.text}
                    </span>
                )}
            </button>
            <div className="media-card-panel">
                <div className="media-card-actions" role="group" aria-label={`Actions for ${title}`}>
                    <button
                        type="button"
                        className="card-action-btn"
                        title={isUpcoming ? "Watch Trailer" : "Play"}
                        aria-label={isUpcoming ? "Watch Trailer" : "Play"}
                        onClick={handlePlay}
                    >
                        <Play aria-hidden="true" size={16} />
                    </button>
                    <button
                        type="button"
                        className="card-action-btn"
                        title="Info"
                        onClick={(e) => { e.stopPropagation(); openDetails(item); }}
                    >
                        <Info aria-hidden="true" size={16} />
                    </button>
                    {!isUpcoming && (
                        <button
                            type="button"
                            className="card-action-btn"
                            title={isWatched ? "Remove from Watched" : "Mark as Watched"}
                            aria-label="Watched"
                            aria-pressed={isWatched}
                            onClick={handleWatched}
                        >
                            <Eye aria-hidden="true" size={16} color={isWatched ? "#4cd964" : "currentColor"} />
                        </button>
                    )}
                    <button
                        type="button"
                        className={`card-action-btn${isSaved ? " is-saved" : ""}`}
                        title={listActionLabel}
                        aria-label={listActionLabel}
                        aria-expanded={isListOpen}
                        onClick={(e) => { e.stopPropagation(); if(onAddToList) { const rect = e.currentTarget.getBoundingClientRect(); onAddToList({ item, rect }); } }}
                    >
                        {isSaved
                            ? <Bookmark size={16} fill="currentColor" aria-hidden="true" />
                            : <Plus size={16} aria-hidden="true" />}
                    </button>
                </div>
                <div className="media-card-summary">
                    <span className="media-card-title">{title}</span>
                    <span className="media-card-meta">
                        {rating && (
                            <span><Star size={12} fill="currentColor" aria-hidden="true" /> {rating}</span>
                        )}
                        {year && <span>{year}</span>}
                        <span><span className="media-card-type">{formatMediaType(type)}</span></span>
                    </span>
                </div>
            </div>
        </article>
    );
}
