import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, List } from "lucide-react";
import Check from "@wonder-design/icons-react/icons/check";
import Close from "@wonder-design/icons-react/icons/close";
import Pencil from "@wonder-design/icons-react/icons/pencil";
import Plus from "@wonder-design/icons-react/icons/plus";
import Trash from "@wonder-design/icons-react/icons/trash";
import { useNavigate } from "react-router-dom";
import { useWatchlistStore } from "../stores/watchlist";
import { useCustomListsStore } from "../stores/customLists";
import { imageUrl } from "../utils/tmdb";
import { getHistory, removeFromHistory } from "../utils/history";
import CardCue from "../components/CardCue";
import ListActionDialog from "../components/ListActionDialog";
import CompactListsTable from "../components/CompactListsTable";
import { BlurFade } from "../components/ui/blur-fade";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion";
import "./myList.css";

const RANDOM_LIST_NAMES = [
    "Friday Binge",
    "Sci-Fi Favorites",
    "Action Packed",
    "Chilled Sunday",
    "Classics to Watch",
    "Late Night Thrills",
    "Must-Watch Movies",
    "Anime Marathon",
    "Documentary Night",
    "Award Winners",
    "Guilty Pleasures",
    "Epic Adventures",
    "Family Movie Night",
    "Spooky Season",
    "Rom-Com Escapes"
];

const MyListPage = () => {
    const navigate = useNavigate();
    const reduceMotion = usePrefersReducedMotion();
    const EmptyStateCopy = reduceMotion ? "div" : BlurFade;
    const { watchlist } = useWatchlistStore();
    const { customLists, createList, deleteList, toggleItemInList, moveList, renameList } = useCustomListsStore();

    const [compactView, setCompactView] = useState(false);
    const [listDialog, setListDialog] = useState(null);
    const [expandedListId, setExpandedListId] = useState(null);
    const [isEditingList, setIsEditingList] = useState(false);
    const [isReordering, setIsReordering] = useState(false);
    const [currentlyWatching, setCurrentlyWatching] = useState([]);

    useEffect(() => {
        setIsEditingList(false);
    }, [expandedListId]);

    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = "My Lists - EpicStream";
        setCurrentlyWatching(getHistory());
        return () => {
            document.title = "EpicStream";
        };
    }, []);

    const handleItemClick = (item) => {
        navigate(`/${item.type}/${item.id}`, { state: { movie: item } });
    };

    const submitListAction = (name) => {
        if (listDialog.action === "create") return createList(name);
        if (listDialog.action === "rename") return renameList(listDialog.list.id, name);
        deleteList(listDialog.list.id);
        if (expandedListId === listDialog.list.id) setExpandedListId(null);
    };

    // Combine default watchlist and custom lists
    const allLists = [
        {
            id: "watchlist",
            name: "My Watchlist",
            items: watchlist,
            isDefault: true
        },
        {
            id: "currently_watching",
            name: "Currently Watching",
            items: currentlyWatching,
            isDefault: true
        },
        ...customLists
    ];

    const totalListsCount = allLists.length;
    const showEmptyState = customLists.length === 0 && allLists.every((list) => list.items.length === 0);

    return (
        <div className="my-list-page">
            <main className="browse-page my-list-empty">
                <div className="my-list-empty-topbar">
                    <header className="my-list-empty-header">
                        <h1>My Lists</h1>
                        <p>{totalListsCount} / 16 lists</p>
                    </header>
                    {(!showEmptyState || compactView) && <div className="topbar-actions">
                        <button 
                            className={`my-list-action edit-lists-btn ${isReordering ? 'active' : ''}`}
                            onClick={() => {
                                setCompactView(false);
                                setExpandedListId(null);
                                setIsReordering(!isReordering);
                            }}
                            title={isReordering ? "Done reordering" : "Reorder lists"}
                        >
                            {isReordering ? <Check size={18} /> : <Pencil size={18} />}
                        </button>
                        <button
                            type="button"
                            className={`my-list-action${compactView ? " active" : ""}`}
                            aria-pressed={compactView}
                            onClick={() => {
                                setIsReordering(false);
                                setCompactView(!compactView);
                            }}
                        >
                            <List size={18} aria-hidden="true" /> Compact
                        </button>
                        <button
                            type="button"
                            className="my-list-action"
                            onClick={() => setListDialog({ action: "create" })}
                            disabled={totalListsCount >= 16}
                        >
                            <Plus size={18} aria-hidden="true" /> New List
                        </button>
                    </div>}
                </div>

                {showEmptyState && !compactView && (
                    <section className="my-list-empty-state" aria-labelledby="start-list-heading">
                        <div className="my-list-empty-folder" aria-hidden="true"><Plus size={24} /></div>
                        <EmptyStateCopy {...(reduceMotion ? {} : { duration: 0.35, blur: "4px", offset: 4 })}>
                            <h2 id="start-list-heading">Start your first list</h2>
                            <p>Save movies and shows for later, or keep your favorites together in a custom list.</p>
                        </EmptyStateCopy>
                        <button type="button" className="my-list-action" onClick={() => setListDialog({ action: "create" })}>
                            <Plus size={18} aria-hidden="true" /> New List
                        </button>
                    </section>
                )}

                {listDialog && (
                    <ListActionDialog
                        action={listDialog.action}
                        listName={listDialog.list?.name}
                        onClose={() => setListDialog(null)}
                        onSubmit={submitListAction}
                        suggestName={listDialog.action === "create"
                            ? () => RANDOM_LIST_NAMES[Math.floor(Math.random() * RANDOM_LIST_NAMES.length)]
                            : undefined}
                    />
                )}

                {compactView && (
                    <CompactListsTable
                        lists={allLists}
                        onOpen={(id) => {
                            setExpandedListId(id);
                            setCompactView(false);
                        }}
                        onRename={(list) => setListDialog({ action: "rename", list })}
                        onDelete={(list) => setListDialog({ action: "delete", list })}
                    />
                )}

                <div className="lists-vertical-list" hidden={compactView}>
                    {allLists.map((list) => {
                        const isExpanded = expandedListId === list.id;

                        return (
                            <div 
                                key={list.id} 
                                className={`list-row-container ${isExpanded ? 'expanded' : ''} ${isReordering ? 'reordering-mode' : ''}`}
                            >
                                <div 
                                    className="list-row-item"
                                    onClick={() => {
                                        if (isReordering) return;
                                        setExpandedListId(isExpanded ? null : list.id);
                                    }}
                                >
                                    <div className="row-details">
                                        <div className="row-name-wrap">
                                            <h3 className="row-name">{list.name}</h3>
                                            {isReordering && !list.isDefault && (
                                                <button
                                                    type="button"
                                                    className="rename-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setListDialog({ action: "rename", list });
                                                    }}
                                                    title="Rename List"
                                                >
                                                    <Pencil size={13} />
                                                </button>
                                            )}
                                        </div>
                                        <p className="row-meta">
                                            {list.isDefault ? "Default list • " : ""}
                                            {list.items.length} {list.items.length === 1 ? 'item' : 'items'}
                                        </p>
                                    </div>

                                    <div className="list-row-right-corner">
                                        {isReordering && !list.isDefault && (
                                            <div className="reorder-actions-buttons" onClick={(e) => e.stopPropagation()}>
                                                <button 
                                                    className="reorder-action-btn move-up-btn"
                                                    disabled={customLists.findIndex(l => l.id === list.id) === 0}
                                                    onClick={() => moveList(list.id, "up")}
                                                    title="Move Up"
                                                >
                                                    <ChevronUp size={16} />
                                                </button>
                                                <button 
                                                    className="reorder-action-btn move-down-btn"
                                                    disabled={customLists.findIndex(l => l.id === list.id) === customLists.length - 1}
                                                    onClick={() => moveList(list.id, "down")}
                                                    title="Move Down"
                                                >
                                                    <ChevronDown size={16} />
                                                </button>
                                            </div>
                                        )}
                                        {!isReordering && isExpanded && (
                                            <div className="expanded-actions-buttons" onClick={(e) => e.stopPropagation()}>
                                                {list.items.length > 0 && (
                                                    <button 
                                                        className={`expanded-action-btn edit-btn ${isEditingList ? 'active' : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setIsEditingList(!isEditingList);
                                                        }}
                                                        title={isEditingList ? "Done editing" : "Edit list items"}
                                                    >
                                                        {isEditingList ? <Check size={16} /> : <Pencil size={16} />}
                                                    </button>
                                                )}
                                                {!list.isDefault && (
                                                    <button 
                                                        className="expanded-action-btn delete-list-btn"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setListDialog({ action: "delete", list });
                                                        }}
                                                        title="Delete entire list"
                                                    >
                                                        <Trash size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                        {!isReordering && (
                                            <div className="list-row-arrow">
                                                <ChevronDown size={22} strokeWidth={2.5} />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="row-expanded-content">

                                        {list.items.length === 0 ? (
                                            <div className="row-empty-content">
                                                <List size={32} />
                                                <p>This list is empty. Browse movies/shows to add some!</p>
                                            </div>
                                        ) : (
                                            <div className={`row-items-grid ${isEditingList ? 'grid-editing' : ''}`}>
                                                {list.items.map((item) => (
                                                    <button
                                                        type="button"
                                                        key={item.id + item.type} 
                                                        className={`my-list-item card-interaction${isEditingList ? " editing" : ""}`}
                                                        aria-label={isEditingList ? `Remove ${item.title} from list` : undefined}
                                                        onClick={() => {
                                                            if (isEditingList) {
                                                                if (list.id === "currently_watching") {
                                                                    removeFromHistory(item.id);
                                                                    setCurrentlyWatching(getHistory());
                                                                } else {
                                                                    toggleItemInList(list.id, item, item.type);
                                                                }
                                                            } else {
                                                                handleItemClick(item);
                                                            }
                                                        }}
                                                    >
                                                        <span className="card-img-wrapper card-artwork">
                                                            <img 
                                                                src={imageUrl(item.poster_path, "w185")} 
                                                                alt=""
                                                                loading="lazy"
                                                            />
                                                            {isEditingList ? (
                                                                <span className="remove-item-badge" aria-hidden="true">
                                                                    <Close size={14} />
                                                                </span>
                                                            ) : <CardCue />}
                                                        </span>
                                                        <span className="my-list-title">{item.title}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default MyListPage;
