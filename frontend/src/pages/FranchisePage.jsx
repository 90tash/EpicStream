/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Bookmark, Layers, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import ListModal from '../components/ListModal';
import MediaCard from '../components/MediaCard';
import CardCue from '../components/CardCue';
import TrailerModal from '../components/TrailerModal';
import useTrailer from '../hooks/useTrailer';
import { franchises, getFranchiseCover, getFranchiseTitles } from '../utils/franchises';
import { imageUrl } from '../utils/tmdb';
import './franchisePage.css';

const STORAGE_KEY = 'epicstream_saved_franchises';

function readSavedFranchises() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function FranchiseTile({ franchise, search }) {
    const tile = useRef(null);
    const [cover, setCover] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                observer.disconnect();
                getFranchiseCover(franchise, controller.signal).then((item) => {
                    if (!controller.signal.aborted) setCover(item?.backdrop_path || item?.poster_path || null);
                });
            }
        }, { rootMargin: '150px' });
        observer.observe(tile.current);
        return () => {
            controller.abort();
            observer.disconnect();
        };
    }, [franchise]);

    return (
        <Link ref={tile} className="franchise-tile card-interaction" to={{ pathname: `/franchises/${franchise.slug}`, search }}>
            <div className="franchise-cover card-artwork">
                <Layers aria-hidden="true" />
                {cover && <img src={imageUrl(cover, 'w780')} alt="" loading="lazy" />}
                <CardCue />
            </div>
            <h2>{franchise.name}</h2>
        </Link>
    );
}

function FranchiseDetail({ franchise, saved, onSave }) {
    const navigate = useNavigate();
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const [isRetrying, setIsRetrying] = useState(false);
    const [listModalItem, setListModalItem] = useState(null);
    const { selectedTrailer, handleWatchTrailer, closeTrailer } = useTrailer();

    useEffect(() => {
        const controller = new AbortController();
        getFranchiseTitles(franchise, controller.signal).then((data) => {
            if (!controller.signal.aborted) {
                setResult(data);
                setIsRetrying(false);
            }
        });
        return () => controller.abort();
    }, [franchise, attempt]);

    const retry = () => {
        setIsRetrying(true);
        setAttempt((count) => count + 1);
    };

    return (
        <>
            <header className="franchise-heading franchise-detail-heading">
                <div className="franchise-detail-title">
                    <h1>{franchise.name}</h1>
                    <div className="franchise-detail-status">
                        {!result && <span role="status">Loading collection…</span>}
                        {result?.items.length > 0 && (
                            <span>{result.items.length} {result.items.length === 1 ? 'title' : 'titles'}</span>
                        )}
                        {result?.unmatched > 0 && (
                            <span role="status">
                                {result.unmatched} {result.unmatched === 1 ? 'title' : 'titles'} couldn’t be matched on TMDB.
                            </span>
                        )}
                        {result?.failed > 0 && (
                            <>
                                <span role="status">
                                    {isRetrying ? 'Retrying title lookups…' : `${result.failed} title ${result.failed === 1 ? 'lookup failed' : 'lookups failed'}.`}
                                </span>
                                <button type="button" className="franchise-action franchise-retry" onClick={retry} disabled={isRetrying}>
                                    Try again
                                </button>
                            </>
                        )}
                    </div>
                </div>
                <button type="button" className="franchise-action" onClick={onSave} aria-pressed={saved}>
                    <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                    {saved ? 'Saved' : 'Save'}
                </button>
            </header>
            {result?.items.length > 0 && (
                <ol className="media-card-grid franchise-poster-grid" role="list">
                    {result.items.map((item, index) => (
                        <li key={`${item.media_type}/${item.id}`}>
                            <MediaCard
                                item={item}
                                position={index + 1}
                                className="franchise-title-card"
                                openDetails={(title) => navigate(`/${title.media_type}/${title.id}`, {
                                    state: { movie: title, type: title.media_type }
                                })}
                                onAddToList={setListModalItem}
                                onWatchTrailer={handleWatchTrailer}
                                activeListItem={listModalItem?.item}
                            />
                        </li>
                    ))}
                </ol>
            )}
            {listModalItem && (
                <ListModal item={listModalItem.item} anchorRect={listModalItem.rect}
                    onClose={() => setListModalItem(null)} />
            )}
            <TrailerModal trailer={selectedTrailer} onClose={closeTrailer} />
        </>
    );
}

export default function FranchisePage() {
    const { slug } = useParams();
    const [params, setParams] = useSearchParams();
    const [saved, setSaved] = useState(readSavedFranchises);
    const [saveError, setSaveError] = useState(false);
    const franchise = franchises.find((entry) => entry.slug === slug);
    const query = params.get('q') || '';
    const savedOnly = params.get('saved') === 'true';
    const catalogParams = new URLSearchParams();
    if (query) catalogParams.set('q', query);
    if (savedOnly) catalogParams.set('saved', 'true');
    const search = catalogParams.toString();
    const matching = franchises.filter((entry) =>
        (!savedOnly || saved.includes(entry.slug))
        && entry.name.toLowerCase().includes(query.trim().toLowerCase()));

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    const updateFilter = (key, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true });
    };

    const toggleSaved = () => {
        const wasSaved = saved.includes(slug);
        const next = wasSaved ? saved.filter((entry) => entry !== slug) : [...saved, slug];
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            setSaved(next);
            setSaveError(false);
            toast.success(wasSaved ? "Removed from saved franchises" : "Franchise saved");
        } catch {
            setSaveError(true);
        }
    };

    return (
        <>
            <main className="browse-page franchise-page">
                {franchise ? (
                    <FranchiseDetail key={slug} franchise={franchise} saved={saved.includes(slug)}
                        onSave={toggleSaved} />
                ) : slug ? (
                    <h1>Franchise not found</h1>
                ) : (
                    <>
                        <header className="franchise-heading">
                            <h1>Franchises</h1>
                            <div className="franchise-tools">
                                <label className="franchise-search">
                                    <Search size={19} aria-hidden="true" />
                                    <input type="search" aria-label="Search franchise collections"
                                        placeholder="Search franchise collections" value={query}
                                        onChange={(event) => updateFilter('q', event.target.value)} />
                                </label>
                                <button type="button" className="franchise-action" aria-pressed={savedOnly}
                                    onClick={() => updateFilter('saved', savedOnly ? '' : 'true')}>
                                    <Bookmark size={19} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
                                    Saved
                                </button>
                            </div>
                        </header>
                        {matching.length ? (
                            <div className="franchise-grid">
                                {matching.map((entry) => <FranchiseTile key={entry.slug} franchise={entry} search={search} />)}
                            </div>
                        ) : (
                            <p className="franchise-status" role="status">
                                {savedOnly && !query.trim() ? 'No saved franchises yet.' : 'No franchises match your search.'}
                            </p>
                        )}
                    </>
                )}
                {franchise && saveError && <p role="alert">Could not save your franchise preference in this browser.</p>}
            </main>
        </>
    );
}
