import { tmdbFetch } from "./tmdb.js";

const STREAMING_TYPES = ["flatrate", "free", "ads"];

export async function fetchNetworkCatalogPage(network, type, genreId, page, signal) {
    const options = { signal };
    const { results, total_pages } = await tmdbFetch(`/discover/${type}`, {
        with_watch_providers: network.providerId,
        watch_region: network.watchRegion,
        with_watch_monetization_types: [...STREAMING_TYPES, "rent"].join("|"),
        ...(genreId ? { with_genres: genreId } : {}),
        sort_by: "popularity.desc",
        page
    }, options);

    // Discover results can disagree with the title's regional streaming offers.
    const matches = [];
    for (let offset = 0; offset < results.length; offset += 5) {
        const batch = results.slice(offset, offset + 5);
        const availability = await Promise.all(batch.map(async ({ id }) => {
            const { results: regions } = await tmdbFetch(`/${type}/${id}/watch/providers`, {}, options);
            const offers = regions[network.watchRegion];
            const streamsOnNetwork = STREAMING_TYPES.some((category) =>
                offers?.[category]?.some(({ provider_id }) => provider_id === network.providerId)
            );
            if (streamsOnNetwork) return true;

            const rentsOnNetwork = offers?.rent?.some(({ provider_id }) => provider_id === network.providerId);
            return Boolean(rentsOnNetwork) && !Object.values(regions).some((regionalOffers) =>
                STREAMING_TYPES.some((category) => regionalOffers[category]?.length > 0)
            );
        }));
        matches.push(...batch.filter((_, index) => availability[index]));
    }

    return { results: matches, total_pages };
}
