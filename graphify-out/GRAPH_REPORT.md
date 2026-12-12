# Graph Report - EpicStream  (2026-12-12)

## Corpus Check
- 72 files · ~60,313 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .example 1)

## Summary
- 278 nodes · 803 edges · 16 communities (12 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Frontend Dependencies
- Home Feed and Media Cards
- Routing and List Pages
- Title Details and Custom Lists
- Vite and Metadata Proxies
- Media Insights and Awards
- TMDB Fetching and Franchises
- Playback and Viewing History
- Root Package Metadata
- Streaming Network Catalog
- Project Setup and Features
- Watchlist State and Storage
- AniList Client
- Vercel API Rewrites

## God Nodes (most connected - your core abstractions)
1. `TvDetails()` - 30 edges
2. `MovieDetails()` - 29 edges
3. `tmdbFetch()` - 28 edges
4. `MediaCard()` - 27 edges
5. `HomeScreen()` - 23 edges
6. `react` - 22 edges
7. `imageUrl()` - 22 edges
8. `lucide-react` - 17 edges
9. `react-router-dom` - 17 edges
10. `WatchPage()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Curated media discovery` --conceptually_related_to--> `useGetTrendingContent()`  [INFERRED]
  README.md → frontend/src/hooks/useGetTrendingContent.jsx
- `EpicStream project overview` --references--> `App()`  [EXTRACTED]
  README.md → frontend/src/App.jsx
- `Movie and TV details` --references--> `MovieDetails()`  [EXTRACTED]
  README.md → frontend/src/pages/MovieDetails.jsx
- `Proposed provider-specific wake lock` --references--> `WATCH_PROVIDERS`  [EXTRACTED]
  md/server-wake-lock-audit.md → frontend/src/pages/WatchPage.jsx
- `EpicStream project overview` --references--> `EpicStream HTML entry point`  [EXTRACTED]
  README.md → frontend/index.html

## Import Cycles
- None detected.

## Communities (16 total, 4 thin omitted)

### Community 0 - "Frontend Dependencies"
Cohesion: 0.06
Nodes (42): dependencies, lucide-react@^0.469.0, react@^18.3.1, react-dom@^18.3.1, react-hot-toast@^2.5.1, react-player@^2.16.0, react-router-dom@^7.1.1, zustand@^5.0.2 (+34 more)

### Community 1 - "Home Feed and Media Cards"
Cohesion: 0.14
Nodes (28): Footer(), MediaCard(), RankRibbon(), categories, SearchPage(), getRelativeTime(), HeroSkeleton(), HistoryCard() (+20 more)

### Community 2 - "Routing and List Pages"
Cohesion: 0.15
Nodes (18): App(), CardCue(), ListModal(), Navbar(), TrailerModal(), useTrailer(), FranchiseDetail(), FranchisePage() (+10 more)

### Community 3 - "Title Details and Custom Lists"
Cohesion: 0.19
Nodes (20): CastCard(), useScrollArrows(), formatDate(), formatRuntime(), MovieDetails(), formatDate(), formatEpisodeDate(), TvDetails() (+12 more)

### Community 4 - "Vite and Metadata Proxies"
Cohesion: 0.15
Nodes (12): handler(), handleMdbListRequest(), handler(), handleOmdbRequest(), handler(), disallowedParams, execFileAsync, fetchWithCurl() (+4 more)

### Community 5 - "Media Insights and Awards"
Cohesion: 0.21
Nodes (15): AwardBadge(), formatCurrency(), getAwardPrestige(), ImdbLogo(), LetterboxdLogo(), MediaInsightsModal(), MetacriticLogo(), parseAwardsData() (+7 more)

### Community 6 - "TMDB Fetching and Franchises"
Cohesion: 0.22
Nodes (12): TrendingMovies(), useGetTrendingContent(), useContentStore, cachedFetch(), findTitle(), franchises, getFranchiseCover(), getFranchiseTitles() (+4 more)

### Community 7 - "Playback and Viewing History"
Cohesion: 0.21
Nodes (12): AdsIcon(), formatDate(), getPositiveInt(), getProviderLabel(), WATCH_PROVIDERS, WatchPage(), getWatchedEpisodes(), updateHistoryProgress() (+4 more)

### Community 8 - "Root Package Metadata"
Cohesion: 0.14
Nodes (13): author, description, keywords, license, name, private, scripts, build (+5 more)

### Community 9 - "Streaming Network Catalog"
Cohesion: 0.26
Nodes (9): GENRES, NetworkBrowse(), NetworkGenrePicker(), NetworkRow(), NetworkRows(), NETWORKS, useNetworkCatalog(), fetchNetworkCatalogPage() (+1 more)

### Community 10 - "Project Setup and Features"
Cohesion: 0.22
Nodes (9): EpicStream HTML entry point, EpicStream frontend setup, TMDB API key setup, Vite development and build, Curated media discovery, EpicStream project overview, Movie and TV details, TMDB integration (+1 more)

### Community 11 - "Watchlist State and Storage"
Cohesion: 0.71
Nodes (5): useWatchlistStore, addToWatchlist(), getWatchlist(), isInWatchlist(), removeFromWatchlist()

## Knowledge Gaps
- **2 isolated node(s):** `My List watchlist`, `Vite development and build`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 64 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Routing and List Pages` to `Frontend Dependencies`, `Home Feed and Media Cards`, `Title Details and Custom Lists`, `Media Insights and Awards`, `TMDB Fetching and Franchises`, `Playback and Viewing History`, `Streaming Network Catalog`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **What connects `My List watchlist`, `Vite development and build` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Frontend Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06448202959830866 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Routing and List Pages` to `Frontend Dependencies`, `Home Feed and Media Cards`, `Title Details and Custom Lists`, `Media Insights and Awards`, `Playback and Viewing History`, `Streaming Network Catalog`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `Home Feed and Media Cards` be split into smaller, more focused modules?**
  _Cohesion score 0.1402439024390244 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `Routing and List Pages` to `Frontend Dependencies`, `Home Feed and Media Cards`, `Title Details and Custom Lists`, `Playback and Viewing History`, `Streaming Network Catalog`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `Routing and List Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.1465149359886202 - nodes in this community are weakly interconnected._
## Scan Scope and Graph Health

- Scan corpus spans 68 source and configuration inputs and 4 project documents, including the HTML entry point. Static PNG artwork and project-local agent guidance were excluded.
- Graphify skipped structural parsing for 18 stylesheets. Stylesheet imports may appear as references.
- The extraction diagnostic flagged 17 unresolved endpoints and one self-loop. The undirected export merged two Vite import edges that shared the same endpoints.
- Structural extraction used no model tokens. The semantic extraction tool did not expose its token counts. Zero counters in generated metadata mean no usage was recorded.
- Graphify wrote `graphify-out/` into the working tree. It appears in Git status because it is currently unignored.
