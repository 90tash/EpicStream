/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Star, Play, Info, Eye, Plus, Film } from "lucide-react";
import toast from "react-hot-toast";
import RankRibbon from "./RankRibbon";
import { getTitle, getYear, getRating, formatMediaType, getStatusLabel, getReleaseCountdownInfo, imageUrl } from "../utils/tmdb";
import { addToHistory, getHistory, removeFromHistory } from "../utils/history";
import "./mediaCard.css";

export default function MediaCard({ item, position, className = "", openDetails, openWatch, onAddToList, onWatchTrailer, activeListItem }) {
    const type = item.media_type || (item.title ? "movie" : "tv");
    const rating = getRating(item);
    const year = getYear(item);
    const statusLabel = getStatusLabel(item);
    const countdownInfo = getReleaseCountdownInfo(item.first_air_date || item.release_date);
    const isUpcoming = statusLabel?.text === "Upcoming" || !!countdownInfo?.isFuture;
    const isListOpen = activeListItem?.id === item.id && activeListItem.media_type === item.media_type;
    const artwork = item.poster_path || item.backdrop_path;

    const [isWatched, setIsWatched] = useState(() => getHistory().some(h => h.id === item.id));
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
        openWatch(item);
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
        if (window.innerWidth <= 768) {
            if (!isMobileActive) {
                e.preventDefault();
                setIsMobileActive(true);
                return;
            }
        }
        openDetails(item);
    };

    const isCardActive = isMobileActive || isListOpen;

    return (
        <article
            ref={cardRef}
            className={`browse-card media-card ${className}${position ? " top-ten-card" : ""}${isCardActive ? " mobile-active" : ""}`}
            onClick={handleCardClick}
        >
            {position && <RankRibbon position={position} />}
            <div className="card-img-wrapper">
                {artwork ? (
                    <img src={imageUrl(artwork, "w500")} alt="" loading="lazy" />
                ) : (
                    <div className="media-card-poster-placeholder"><Film aria-hidden="true" /></div>
                )}
                {statusLabel && (
                    <span className={`card-status-badge ${statusLabel.className}`}>
                        {statusLabel.text}
                    </span>
                )}
                {/* Mobile view info overlay */}
                <div className="card-mobile-info-container">
                    <div className="card-mobile-title">{getTitle(item)}</div>
                    <div className="card-mobile-meta">
                        {rating && parseFloat(rating) > 0 && (
                            <span className="mobile-rating-wrapper">
                                <Star size={10} fill="currentColor" className="mobile-rating-star" />
                                <span className="rating-mono">{rating}</span> • 
                            </span>
                        )}
                        {year && <span>{year} • </span>}
                        <span>{type === "movie" ? "Movie" : "TV Show"}</span>
                    </div>
                </div>

                <div className={`card-hover-actions${isCardActive ? ' force-show' : ''}`}>
                    <button
                        type="button"
                        className="card-action-btn hover-play-btn"
                        title={isUpcoming ? "Watch Trailer" : "Play"}
                        aria-label={isUpcoming ? "Watch Trailer" : "Play"}
                        onClick={handlePlay}
                    >
                        <Play size={16} fill="currentColor" />
                    </button>
                    <button
                        type="button"
                        className="card-action-btn"
                        title="Info"
                        aria-label={`Info about ${getTitle(item)}`}
                        onClick={(e) => { e.stopPropagation(); openDetails(item); }}
                    >
                        <Info size={16} />
                    </button>
                    {!isUpcoming && (
                        <button
                            type="button"
                            className="card-action-btn"
                            title={isWatched ? "Remove from Watched" : "Mark as Watched"}
                            onClick={handleWatched}
                        >
                            <Eye size={16} color={isWatched ? "#4cd964" : "currentColor"} />
                        </button>
                    )}
                    <button
                        type="button"
                        className="card-action-btn"
                        title="Add to List"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onAddToList) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                onAddToList({ item, rect });
                            }
                        }}
                    >
                        <Plus size={16} />
                    </button>
                </div>
            </div>

            <button type="button" className="card-title media-card-title" onClick={(event) => {
                event.stopPropagation();
                openDetails(item);
            }}>{getTitle(item)}</button>
            <span className="card-meta">
                {rating && parseFloat(rating) > 0 && (
                    <>
                        <Star size={13} fill="currentColor" />
                        {rating}
                        <span className="dot" />
                    </>
                )}
                {year && (
                    <>
                        {year}
                        <span className="dot" />
                    </>
                )}
                {formatMediaType(type)}
            </span>
        </article>
    );
}
