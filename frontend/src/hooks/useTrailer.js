import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getMediaType, tmdbFetch } from "../utils/tmdb";

export default function useTrailer() {
    const [selectedTrailer, setSelectedTrailer] = useState(null);

    useEffect(() => {
        if (selectedTrailer) {
            const originalOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            const handleKeyDown = (e) => {
                if (e.key === "Escape") {
                    setSelectedTrailer(null);
                }
            };
            window.addEventListener("keydown", handleKeyDown);
            return () => {
                document.body.style.overflow = originalOverflow;
                window.removeEventListener("keydown", handleKeyDown);
            };
        }
    }, [selectedTrailer]);

    const handleWatchTrailer = async (mediaItem) => {
        if (!mediaItem) return;
        const mediaType = getMediaType(mediaItem) || "movie";
        try {
            const data = await tmdbFetch(`/${mediaType}/${mediaItem.id}/videos`);
            const ytTrailers = (data?.results || []).filter(
                v => v.site === "YouTube" && v.key && (v.type === "Trailer" || v.type === "Teaser")
            );
            ytTrailers.sort((a, b) => {
                const aIsTrailer = a.type === "Trailer" ? 1 : 0;
                const bIsTrailer = b.type === "Trailer" ? 1 : 0;
                if (aIsTrailer !== bIsTrailer) return bIsTrailer - aIsTrailer;

                const aOfficial = a.official ? 1 : 0;
                const bOfficial = b.official ? 1 : 0;
                if (aOfficial !== bOfficial) return bOfficial - aOfficial;

                const dateA = new Date(a.published_at || 0).getTime();
                const dateB = new Date(b.published_at || 0).getTime();
                return dateB - dateA;
            });

            if (ytTrailers.length > 0) {
                setSelectedTrailer(ytTrailers[0]);
            } else {
                toast("Trailer not available yet", { icon: "🎬" });
            }
        } catch (err) {
            console.error("Error fetching trailer:", err);
            toast("Trailer not available yet", { icon: "🎬" });
        }
    };

    return { selectedTrailer, handleWatchTrailer, closeTrailer: () => setSelectedTrailer(null) };
}
