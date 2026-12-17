export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
export const VIDGOLD_ORIGIN = "https://player.vidgold.net";
export const VIDQUEEN_ORIGIN = "https://vidqueen.st";
export const CINEZO_ORIGIN = "https://player.cinezo.live";
export const VIDCINE_ORIGIN = "https://player.vidcine.net";
export const VIDORA_ORIGIN = "https://vidora.ac";
export const VIDSTUCK_ORIGIN = "https://0vidads.top";
export const VIDSTUCK_BACKUP_ORIGIN = "https://vidstuck.cc";
export const BINGR_ORIGIN = "https://bingr.st";

// Both default skins accept progress colors with a luminance of 0.30 or less.
const VIDQUEEN_AND_VIDGOLD_ACCENT = "949494";

export const imageUrl = (path, size = "w500", fallback = "/404.png") => (
    path ? `${IMAGE_BASE_URL}/${size}${path}` : fallback
);

export const tmdbFetch = async (path, params = {}, { signal } = {}) => {
    const query = new URLSearchParams({
        path,
        ...params,
    });

    const response = await fetch(`/api/tmdb?${query.toString()}`, { signal });
    const data = response.ok ? await response.json() : null;

    // TMDB still indexes this movie even when its details endpoint returns 404.
    if (path === "/movie/4689" && (response.status === 404 || data?.status_code === 34)) {
        const { results } = await tmdbFetch("/search/movie", {
            query: "Sympathy for Mr. Vengeance",
            year: 2002,
        }, { signal });
        const movie = results?.find((item) => item.id === 4689);
        if (!movie) throw new Error("TMDB request failed: 404");
        return {
            ...movie,
            imdb_id: "tt0310775",
            release_date: movie.release_date || "2002-03-29",
        };
    }

    if (!response.ok) {
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    return data;
};

export const getTitle = (item) => item?.title || item?.name || "Untitled";

export const getYear = (item) => (
    item?.release_date || item?.first_air_date || ""
).slice(0, 4);

export const getMediaType = (item, fallback = "movie") => {
    if (item?.media_type) return item.media_type;
    if (item?.profile_path || item?.known_for_department) return "person";
    if (item?.first_air_date || item?.name) return "tv";
    return fallback;
};

export const formatMediaType = (type) => {
    if (type === "tv") return "TV Show";
    if (type === "person") return "Person";
    return "Movie";
};

export const getRating = (item) => (
    typeof item?.vote_average === "number" ? item.vote_average.toFixed(1) : null
);

export const getStatusLabel = (item) => {
    if (!item) return null;
    const type = getMediaType(item);

    // Check if it's a TV show with a new season
    if (type === "tv" && item.seasons && item.seasons.length > 0) {
        const validSeasons = item.seasons.filter(s => s.season_number > 0);
        if (validSeasons.length > 1) {
            // Sort seasons by season_number descending
            const sortedSeasons = [...validSeasons].sort((a, b) => b.season_number - a.season_number);
            const latestSeason = sortedSeasons[0];
            if (latestSeason.air_date) {
                const airDate = new Date(latestSeason.air_date);
                const today = new Date();
                const ninetyDaysAgo = new Date();
                ninetyDaysAgo.setDate(today.getDate() - 90);
                
                if (airDate > today || (airDate >= ninetyDaysAgo && airDate <= today)) {
                    return { text: "New Season", className: "status-newseason" };
                }
            }
        }
    }

    const releaseDateStr = item.release_date || item.first_air_date;
    if (!releaseDateStr) return null;

    const releaseDate = new Date(releaseDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    releaseDate.setHours(0, 0, 0, 0);

    if (releaseDate > today) {
        return { text: "Upcoming", className: "status-upcoming" };
    }

    // Recent release (within 60 days)
    const sixtyDaysAgo = new Date(today);
    sixtyDaysAgo.setDate(today.getDate() - 60);

    if (releaseDate >= sixtyDaysAgo && releaseDate <= today) {
        if (type === "movie") {
            if (item.has_digital_release) {
                return null;
            }
            return { text: "In Cinemas", className: "status-incinemas" };
        }
    }

    return null;
};

let releaseDateFormatter;

export const getReleaseCountdownInfo = (releaseDateStr) => {
    if (!releaseDateStr) return null;

    const parts = releaseDateStr.split('-');
    if (parts.length < 3) {
        if (parts.length === 1 && parts[0] && parts[0].length === 4) {
            return {
                isFuture: true,
                text: `Not Yet Released • Releases in ${parts[0]}`
            };
        }
        return null;
    }

    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const releaseDate = new Date(year, month, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    releaseDate.setHours(0, 0, 0, 0);

    const diffTime = releaseDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return { isFuture: false, text: null };
    }

    releaseDateFormatter ??= new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
    const formattedDate = Number.isNaN(diffDays) ? releaseDate.toString() : releaseDateFormatter.format(releaseDate);

    let countdownPrefix = "";
    if (diffDays === 0) {
        countdownPrefix = "Releasing today";
    } else if (diffDays === 1) {
        countdownPrefix = "Coming tomorrow";
    } else if (diffDays <= 30) {
        countdownPrefix = `Coming in ${diffDays} days`;
    } else {
        countdownPrefix = "Not Yet Released";
    }

    return {
        isFuture: true,
        diffDays,
        formattedDate,
        text: `${countdownPrefix} • ${formattedDate}`
    };
};


export const tmdbGetImages = async (type, id) => {
    try {
        const data = await tmdbFetch(`/${type}/${id}/images`, { include_image_language: "en,null" });
        return data;
    } catch (error) {
        console.error("Error fetching images:", error);
        return { logos: [], backdrops: [], posters: [] };
    }
};

export const tmdbGetSeason = async (tvId, seasonNumber) => {
    try {
        const data = await tmdbFetch(`/tv/${tvId}/season/${seasonNumber}`);
        return data;
    } catch (error) {
        console.error(`Error fetching season ${seasonNumber}:`, error);
        return { episodes: [] };
    }
};

export const tmdbGetRecommendations = async (type, id) => {
    try {
        let data = await tmdbFetch(`/${type}/${id}/recommendations`);
        if (!data.results || data.results.length === 0) {
            data = await tmdbFetch(`/${type}/${id}/similar`);
        }
        return data.results || [];
    } catch (error) {
        console.error(`Error fetching recommendations for ${type} ${id}:`, error);
        return [];
    }
};

// =========================================================================
// EMBED PLAYER PROVIDER CONFIGURATION
// To switch the main embed provider, uncomment your preferred option below 
// and ensure all others are commented out.
// =========================================================================
export const ACTIVE_PROVIDER = "vidrift"; // Rift — embed.vidrift.in (Default)
// export const ACTIVE_PROVIDER = "zxc"; // Titan — zxcstream.cc
// export const ACTIVE_PROVIDER = "vidsrc_to"; // Option 2: VidSrc.to
// export const ACTIVE_PROVIDER = "vidsrc_me"; // Option 3: VidSrc.me (Alternative API format)
// export const ACTIVE_PROVIDER = "vidlink"; // Option 4: VidLink.pro (Default)

export const getPlayerUrl = (type, id, season = 1, episode = 1, provider = ACTIVE_PROVIDER, progress = 0, nxshaSettings = {}, anilistId = null, logoUrl = "") => {
    const color = "ffffff"; // Project accent color
    const commonParams = `overlay=true&color=${color}`;
    
    switch (provider) {
        case "atlantic":
        case "aqua": {
            if (type === "movie") {
                return `https://atlantic.st/embed/movie/${id}`;
            }
            return `https://atlantic.st/embed/tv/${id}/${season}/${episode}`;
        }

        case "vidora": {
            const params = new URLSearchParams({
                primaryColor: color,
                secondaryColor: "16181d",
                iconColor: color,
                autoplay: "false",
            });
            if (Number.isFinite(progress) && progress > 0) {
                params.set("startAt", String(Math.floor(progress)));
            }

            const path = type === "movie" ? `/movie/${id}` : `/tv/${id}/${season}/${episode}`;
            return `${VIDORA_ORIGIN}${path}?${params}`;
        }

        case "vidly": {
            const params = ["color=ffffff", "autoplay=1"];
            if (progress > 0) {
                params.push(`t=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextEpisode=1");
                return `https://vidly.pro/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://vidly.pro/movie/${id}?${params.join("&")}`;
        }

        case "cinezo": {
            const params = new URLSearchParams({
                primarycolor: color,
                secondarycolor: "16181d",
                iconcolor: color,
                autoplay: "false",
                poster: "true",
                chromecast: "true",
                servericon: "true",
                setting: "true",
                pip: "true",
                font: "Roboto",
                fontcolor: color,
                fontsize: "20",
                opacity: "0.5",
            });
            if (logoUrl) params.set("logourl", logoUrl);

            const path = type === "movie"
                ? `/embed/movie/${id}`
                : `/embed/tv/${id}/${season}/${episode}`;
            return `${CINEZO_ORIGIN}${path}?${params}`;
        }

        case "vidcine": {
            const params = new URLSearchParams({
                color,
                autoplay: "true",
                muted: "true",
            });
            if (Number.isFinite(progress) && progress > 0) {
                params.set("t", String(Math.round(progress)));
            }

            const path = type === "movie"
                ? `/embed/movie/${id}`
                : `/embed/tv/${id}/${season}/${episode}`;
            return `${VIDCINE_ORIGIN}${path}?${params}`;
        }

        case "zen": {
            if (type === "movie") {
                return `https://playapi.co/movie/${id}`;
            }
            return `https://playapi.co/tv/${id}/${season}/${episode}`;
        }

        case "chillflix":
        case "chill": {
            const params = ["autoplay=true", "watchparty=false"];
            if (progress > 0) {
                params.push(`startAt=${Math.round(progress)}`);
            }
            const query = params.length > 0 ? `?${params.join("&")}` : "";
            if (type === "movie") {
                return `https://www.chillflix.lol/embed/movie/${id}${query}`;
            }
            return `https://www.chillflix.lol/embed/tv/${id}/${season}/${episode}${query}`;
        }

        case "vidstuck":
        case "star": {
            const params = [
                "color=ffffff",
                "branding=EpicStream",
                "overlay=true",
                "subtitle=english"
            ];
            if (progress > 0) {
                params.push(`progress=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextEpisode=true", "autoplayNextEpisode=true");
                return `${VIDSTUCK_ORIGIN}/embed/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `${VIDSTUCK_ORIGIN}/embed/movie/${id}?${params.join("&")}`;
        }


        case "vidrift":
        case "rift": {
            const params = ["brand=EpicStream", "brandColor=ffffff"];
            const query = params.length > 0 ? `?${params.join("&")}` : "";
            if (type === "movie") {
                return `https://embed.vidrift.in/embed/movie/${id}${query}`;
            }
            return `https://embed.vidrift.in/embed/tv/${id}/${season}/${episode}${query}`;
        }

        case "vidqueen": {
            const params = new URLSearchParams({
                primarycolor: VIDQUEEN_AND_VIDGOLD_ACCENT,
                secondarycolor: "16181d",
                iconcolor: color,
                autoplay: "true",
                q: "2160",
            });

            const path = type === "movie"
                ? `/embed/movie/${id}`
                : `/embed/tv/${id}/${season}/${episode}`;
            return `${VIDQUEEN_ORIGIN}${path}?${params}`;
        }

        case "vidgold": {
            const params = new URLSearchParams({
                primarycolor: VIDQUEEN_AND_VIDGOLD_ACCENT,
                secondarycolor: "16181d",
                iconcolor: color,
                icon: "outline",
                opacity: "0.45",
                autoplay: "true",
                chromecast: "true",
                pip: "true",
            });

            const path = type === "movie"
                ? `/embed/movie/${id}`
                : `/embed/tv/${id}/${season}/${episode}`;
            return `${VIDGOLD_ORIGIN}${path}?${params}`;
        }

        case "cinemaos":
        case "ninja": {
            const params = ["theme=ffffff", "autoPlay=true"];
            if (progress > 0) {
                params.push(`startTime=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextButton=true", "autoNext=true");
                return `https://cinemaos.tech/player/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://cinemaos.tech/player/${id}?${params.join("&")}`;
        }

        case "bingr": {
            if (type === "movie") {
                return `${BINGR_ORIGIN}/watch/movie/${id}`;
            }
            return `${BINGR_ORIGIN}/watch/tv/${id}/${season}/${episode}`;
        }

        case "peachify": {
            const baseUrl = "https://peachify.top";
            let url = "";
            if (type === "movie") {
                url = `${baseUrl}/embed/movie/${id}`;
            } else {
                url = `${baseUrl}/embed/tv/${id}/${season}/${episode}`;
            }
            const params = [
                "accent=ffffff",
                "cast=hide",
                "sub=English",
                "autoPlay=true"
            ];
            if (type === "tv") {
                params.push("showNextBtn=false");
            }
            if (progress > 0) {
                params.push(`startAt=${Math.round(progress)}`);
            }
            return `${url}?${params.join("&")}`;
        }

        case "nxsha": {
            const baseUrl = "https://nxsha.space";
            let url = "";
            if (type === "movie") {
                url = `${baseUrl}/embed/movie/${id}`;
            } else {
                url = `${baseUrl}/embed/tv/${id}/${season}/${episode}`;
            }
            
            const server = nxshaSettings.server || "MbPly-[Multi-Lang]";
            const oneServer = nxshaSettings.oneServer ?? false;
            const sub = nxshaSettings.sub || "en";
            const lang = nxshaSettings.lang || "";
            const disableDl = nxshaSettings.disableDl ?? true;
            const disableAd = nxshaSettings.disableAd ?? true;
            
            const params = [];
            if (server) params.push(`server=${encodeURIComponent(server)}`);
            if (oneServer) params.push("one_server=true");
            if (sub) params.push(`sub=${encodeURIComponent(sub)}`);
            if (lang) params.push(`lang=${encodeURIComponent(lang)}`);
            if (disableDl) params.push("disable_dl_button=true");
            if (disableAd) params.push("disable_app_ad=true");
            
            if (params.length > 0) {
                url += `?${params.join("&")}`;
            }
            return url;
        }

        case "vidy": {
            const params = ["color=ffffff"];
            if (progress > 0) {
                params.push(`progress=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextEpisode=false", "autoplayNextEpisode=false", "episodeSelector=false");
                return `https://vidy.st/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://vidy.st/movie/${id}?${params.join("&")}`;
        }
            
        case "modiplay":
            if (type === "movie") {
                return `https://rozgarlelo.modiplay.xyz/embed/tmdb/movie?id=${id}&without_ad=1`;
            }
            return `https://rozgarlelo.modiplay.xyz/embed/tmdb/tv?id=${id}&s=${season}&e=${episode}&without_ad=1`;
            
        case "vidzee":
            if (type === "movie") {
                return `https://player.vidzee.wtf/embed/movie/${id}`;
            }
            return `https://player.vidzee.wtf/embed/tv/${id}/${season}/${episode}`;
            
        case "viduki_multi":
            if (type === "movie") {
                return `https://viduki.net/1/movie/${id}?color=${color}`;
            }
            return `https://viduki.net/1/tv/${id}/${season}/${episode}?color=${color}`;
            
        case "viduki_indian":
            if (type === "movie") {
                return `https://viduki.net/2/movie/${id}?color=${color}`;
            }
            return `https://viduki.net/2/tv/${id}/${season}/${episode}?color=${color}`;
            
        case "vidup": {
            const params = ["autoPlay=true", "theme=ffffff"];
            if (progress > 0) {
                params.push(`startAt=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextButton=true", "autoNext=true");
                return `https://vidup.to/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://vidup.to/movie/${id}?${params.join("&")}`;
        }

        case "vidcore": {
            const params = ["autoPlay=true", "theme=ffffff"];
            if (progress > 0) {
                params.push(`startAt=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextButton=true", "autoNext=true");
                return `https://vidcore.net/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://vidcore.net/movie/${id}?${params.join("&")}`;
        }
            
        case "vidnest": {
            if (type === "movie") {
                const progressParam = progress > 0 ? `?startAt=${Math.round(progress)}` : "";
                return `https://vidnest.fun/movie/${id}${progressParam}`;
            }
            const params = ["prevepisode=hide", "nextepisode=hide"];
            if (progress > 0) {
                params.push(`progress=${Math.round(progress)}`);
            }
            return `https://vidnest.fun/tv/${id}/${season}/${episode}?${params.join("&")}`;
        }
            
        case "mapple": {
            const theme = "ffffff"; // Project accent color
            if (type === "movie") {
                return `https://mapple.uk/watch/movie/${id}?autoPlay=true&theme=${theme}&title=true&poster=true`;
            }
            return `https://mapple.uk/watch/tv/${id}-${season}-${episode}?autoPlay=true&theme=${theme}&nextButton=true&autoNext=true&title=true&poster=true`;
        }
            
        case "vidfast": {
            const theme = "ffffff"; // Project accent color
            if (type === "movie") {
                return `https://vidfast.vc/movie/${id}?autoPlay=true&theme=${theme}`;
            }
            return `https://vidfast.vc/tv/${id}/${season}/${episode}?autoPlay=true&theme=${theme}&nextButton=true&autoNext=true`;
        }
            
        case "zxc": {
            const themeColor = "ffffff"; // Project accent color
            const params = `color=${themeColor}&autoplay=true`;
            if (type === "movie") {
                return `https://zxcstream.cc/player/movie/${id}?${params}`;
            }
            return `https://zxcstream.cc/player/tv/${id}/${season}/${episode}?${params}`;
        }
            
        case "vidlove": {
            const themeColor = "ffffff"; // Project accent color
            const params = `primarycolor=${themeColor}&iconcolor=ffffff&autoplay=true&poster=true&chromecast=true&setting=true&pip=true&servericon=true`;
            if (type === "movie") {
                return `https://player.vidlove.cc/embed/movie/${id}?${params}`;
            }
            return `https://player.vidlove.cc/embed/tv/${id}/${season}/${episode}?${params}`;
        }
            
        case "vsembed": {
            const params = ["autoplay=1", "ds_lang=en"];
            if (progress > 0) {
                params.push(`startAt=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("autonext=1");
                return `https://vsembed.ru/embed/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://vsembed.ru/embed/movie/${id}?${params.join("&")}`;
        }
            
        case "vidbolt": {
            const params = ["theme=ffffff", "autoPlay=true"];
            if (progress > 0) {
                params.push(`startAt=${Math.round(progress)}`);
            }
            if (type === "movie") {
                return `https://vidbolt.xyz/movie/${id}?${params.join("&")}`;
            }
            return `https://vidbolt.xyz/tv/${id}/${season}/${episode}?${params.join("&")}`;
        }

            
        case "vidlink": {
            const primaryColor = "ffffff"; // White accent
            const secondaryColor = "8a8e98"; // Muted grey
            const iconColor = "ffffff"; // White icon color matching app
            const params = `primaryColor=${primaryColor}&secondaryColor=${secondaryColor}&iconColor=${iconColor}&nextbutton=true&autoplay=true`;
            
            if (type === "movie") {
                return `https://vidlink.pro/movie/${id}?${params}`;
            }
            return `https://vidlink.pro/tv/${id}/${season}/${episode}?${params}`;
        }
            
        case "vidking": {
            const themeColor = "ffffff";
            const common = `color=${themeColor}&autoPlay=true`;
            const progressParam = progress > 0 ? `&progress=${progress}` : "";
            
            if (type === "movie") {
                return `https://www.vidking.net/embed/movie/${id}?${common}${progressParam}`;
            }
            return `https://www.vidking.net/embed/tv/${id}/${season}/${episode}?${common}&nextEpisode=true&episodeSelector=true${progressParam}`;
        }
            
        default: {
            const params = ["color=ffffff"];
            if (progress > 0) {
                params.push(`progress=${Math.round(progress)}`);
            }
            if (type === "tv") {
                params.push("nextEpisode=false", "autoplayNextEpisode=false", "episodeSelector=false");
                return `https://vidy.st/tv/${id}/${season}/${episode}?${params.join("&")}`;
            }
            return `https://vidy.st/movie/${id}?${params.join("&")}`;
        }
    }
};

export const getAnimePlayerUrl = (animeId, episode = 1, type = "tv") => {
    switch (ACTIVE_PROVIDER) {
        case "vidly":
            return `https://vidly.pro/anime/${animeId}/${episode}/sub?color=ffffff&autoplay=1`;

        case "zxc": {
            const params = `color=ffffff&autoplay=true`;
            return type === "movie"
                ? `https://zxcstream.cc/player/movie/${animeId}?${params}`
                : `https://zxcstream.cc/player/tv/${animeId}/1/${episode}?${params}`;
        }

        case "vidy":
            return type === "movie"
                ? `https://vidy.st/anime/${animeId}?color=ffffff`
                : `https://vidy.st/anime/${animeId}/${episode}?color=ffffff&nextEpisode=false&autoplayNextEpisode=false&episodeSelector=false`;
                
        case "vidsrc_to":
            return type === "movie"
                ? `https://vidsrc.to/embed/anime/${animeId}`
                : `https://vidsrc.to/embed/anime/${animeId}/${episode}`;
                
        case "vidlink":
            return type === "movie"
                ? `https://vidlink.pro/embed/anime/${animeId}`
                : `https://vidlink.pro/embed/anime/${animeId}/${episode}`;

        case "vidnest":
            return type === "movie"
                ? `https://vidnest.fun/anime/${animeId}`
                : `https://vidnest.fun/anime/${animeId}/${episode}/sub`;
                
        case "vidbolt":
            return type === "movie"
                ? `https://vidbolt.xyz/anime/${animeId}?theme=ffffff&autoPlay=true`
                : `https://vidbolt.xyz/anime/${animeId}/${episode}?theme=ffffff&autoPlay=true`;
                
        default:
            return type === "movie"
                ? `https://vidy.st/anime/${animeId}?color=ffffff`
                : `https://vidy.st/anime/${animeId}/${episode}?color=ffffff&nextEpisode=false&autoplayNextEpisode=false&episodeSelector=false`;
    }
};

export const prioritizeSimilarContent = (currentShow, recommendationsList) => {
    if (!currentShow || !recommendationsList || recommendationsList.length === 0) {
        return recommendationsList;
    }

    const currentLang = currentShow.original_language;
    const currentCountries = Array.isArray(currentShow.origin_country)
        ? currentShow.origin_country
        : (currentShow.production_countries?.map(c => c.iso_3166_1) || []);

    const currentGenres = currentShow.genres?.map(g => g.id || g) || [];
    
    // 1. Anime Detection
    const isCurrentAnime = currentGenres.includes(16) && 
        (currentCountries.includes("JP") || currentLang === "ja");

    // 2. Indian Content Detection
    const indianLanguages = ["hi", "te", "ta", "ml", "kn", "pa", "bn", "gu", "mr", "ur"];
    const isCurrentIndian = currentCountries.includes("IN") || indianLanguages.includes(currentLang);

    // 3. Korean Content Detection
    const isCurrentKorean = currentCountries.includes("KR") || currentLang === "ko";

    const scoredList = recommendationsList.map(item => {
        let score = 0;

        const itemLang = item.original_language;
        const itemCountries = Array.isArray(item.origin_country)
            ? item.origin_country
            : (item.production_countries?.map(c => c.iso_3166_1) || []);
        const itemGenres = item.genre_ids || item.genres?.map(g => g.id || g) || [];

        const isItemAnime = itemGenres.includes(16) && 
            (itemCountries.includes("JP") || itemLang === "ja");

        const isItemIndian = itemCountries.includes("IN") || indianLanguages.includes(itemLang);
        const isItemKorean = itemCountries.includes("KR") || itemLang === "ko";

        // Category matching rules
        if (isCurrentAnime) {
            score += isItemAnime ? 200 : -100;
        } else if (isItemAnime) {
            score -= 100; // Deprioritize anime if current is not anime
        }

        if (isCurrentIndian) {
            score += isItemIndian ? 200 : -100;
        } else if (isItemIndian) {
            score -= 100; // Deprioritize Indian if current is not Indian
        }

        if (isCurrentKorean) {
            score += isItemKorean ? 200 : -100;
        } else if (isItemKorean) {
            score -= 100; // Deprioritize Korean if current is not Korean
        }

        // Generic language matching (for Spanish, French, etc.)
        if (itemLang === currentLang) {
            score += 50;
        } else if (itemLang !== "en" && currentLang !== "en") {
            // If both are non-English and different, deprioritize slightly
            score -= 10;
        }

        // Generic country matching
        const matchingCountries = itemCountries.filter(c => currentCountries.includes(c));
        score += matchingCountries.length * 30;

        // Genre matching
        const matchingGenres = itemGenres.filter(g => currentGenres.includes(g));
        score += matchingGenres.length * 10;

        return { item, score };
    });

    // Sort by score descending
    const sorted = [...scoredList].sort((a, b) => b.score - a.score);
    return sorted.map(entry => entry.item);
};

const MAJOR_STUDIO_PATTERNS = [
    /\bwarner\s*bros\b/i, /\bwb\b/i, /\buniversal\s*(pictures|studios|animation)?\b/i,
    /\bparamount\b/i, /\bcolumbia\s*pictures\b/i, /\bsony\s*pictures\b/i, /\bwalt\s*disney\b/i,
    /\bdisney\b/i, /\bmarvel\s*(studios|entertainment)?\b/i, /\bdc\s*(studios|films|entertainment)?\b/i,
    /\blucasfilm\b/i, /\b(20th|twentieth)\s*century\b/i, /\bpixar\b/i, /\bmetro-goldwyn-mayer\b/i,
    /\bmgm\b/i, /\bunited\s*artists\b/i, /\blionsgate\b/i, /\bdreamworks\b/i, /\bnew\s*line\s*cinema\b/i,
    /\bfocus\s*features\b/i, /\bsearchlight\b/i, /\btristar\b/i, /\bmiramax\b/i, /\bstudiocanal\b/i,
    /\ba24\b/i, /\bblumhouse\b/i, /\batomic\s*monster\b/i, /\blegendary\b/i, /\bbad\s*robot\b/i,
    /\bsyncopy\b/i, /\bplan\s*b\s*entertainment\b/i, /\bmonkeypaw\b/i, /\bamblin\b/i,
    /\bvillage\s*roadshow\b/i, /\bworking\s*title\b/i, /\bneon\b/i, /\bannapurna\b/i,
    /\billumination\b/i, /\bskydance\b/i, /\bapple\s*(original\s*films|studios)\b/i,
    /\bnetflix\b/i, /\bamazon\s*(studios|mgm)\b/i, /\bregency\s*enterprises\b/i,
    /\bscott\s*free\b/i, /\bjerry\s*bruckheimer\b/i, /\bplatinum\s*dunes\b/i,
    /\bchernin\b/i, /\bparticipant\b/i, /\bstx\b/i, /\bsummit\s*entertainment\b/i,
    /\btoho\b/i, /\bghibli\b/i, /\bmubi\b/i, /\bfilm4\b/i, /\bbbc\s*film\b/i,
    /\bcanal\+\b/i, /\beuropacorp\b/i, /\bagbo\b/i, /\blaika\b/i, /\bgaumont\b/i,
    /\bpath[eé]\b/i, /\bcj\s*entertainment\b/i, /\bshowbox\b/i, /\byash\s*raj\s*films\b/i,
    /\bdharma\s*productions\b/i, /\bred\s*chillies\b/i, /\btoei\b/i, /\bshochiku\b/i, /\bkadokawa\b/i
];

export const isMajorStudio = (name) => {
    if (!name) return false;
    return MAJOR_STUDIO_PATTERNS.some(pattern => pattern.test(name));
};
