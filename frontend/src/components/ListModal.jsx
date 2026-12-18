import { useState, useRef, useEffect } from "react";
import { CheckIcon as Check } from "@phosphor-icons/react/dist/csr/Check";
import ListActionDialog from "./ListActionDialog";
import { useWatchlistStore } from "../stores/watchlist";
import { useCustomListsStore } from "../stores/customLists";
import { getMediaType } from "../utils/tmdb";

const SCROLL_DISMISS_DISTANCE = 48;

const ListModal = ({ item, anchorRect, onClose }) => {
    const { customLists, toggleItemInList, getListsForItem, createList } = useCustomListsStore();
    const itemId = item.id;
    const inWatchlist = useWatchlistStore(state => state.isItemInList(itemId));

    const [isCreatingList, setIsCreatingList] = useState(false);
    const menuRef = useRef(null);
    const anchorScrollY = useRef(0);

    const type = item.media_type || getMediaType(item);
    const activeLists = getListsForItem(itemId);

    useEffect(() => {
        if (anchorRect && menuRef.current) {
            anchorScrollY.current = window.scrollY;
            const menu = menuRef.current;
            const menuRect = menu.getBoundingClientRect();
            
            // Show below the button if space is there, otherwise show above
            const spaceBelow = window.innerHeight - anchorRect.bottom;
            const spaceNeeded = menuRect.height + 10;
            let top;
            if (spaceBelow >= spaceNeeded) {
                top = anchorRect.bottom + 10;
            } else {
                top = anchorRect.top - spaceNeeded;
            }

            let left = anchorRect.left + (anchorRect.width / 2) - (menuRect.width / 2);
            
            // Prevent going off-screen horizontally
            if (left < 10) left = 10;
            if (left + menuRect.width > window.innerWidth - 10) {
                left = window.innerWidth - menuRect.width - 10;
            }
            
            // If fallback top is off-screen (above), default back to bottom
            if (top < 10) {
                top = anchorRect.bottom + 10;
            }

            menu.style.position = 'fixed';
            menu.style.top = `${top}px`;
            menu.style.left = `${left}px`;
            menu.style.margin = '0';
        }
    }, [anchorRect]);

    useEffect(() => {
        if (!anchorRect || isCreatingList) return;

        const dismissOnScroll = () => {
            if (Math.abs(window.scrollY - anchorScrollY.current) >= SCROLL_DISMISS_DISTANCE) {
                onClose();
            }
        };

        window.addEventListener("scroll", dismissOnScroll, { passive: true });
        return () => window.removeEventListener("scroll", dismissOnScroll);
    }, [anchorRect, isCreatingList, onClose]);

    const handleCreateList = (name) => createList(name, { item, type });

    const containerStyle = anchorRect 
        ? { display: 'block', zIndex: 99999, background: 'transparent', backdropFilter: 'none' }
        : { display: 'flex', zIndex: 99999 };

    const menuStyle = anchorRect
        ? { position: 'fixed', top: '-9999px', left: '-9999px', margin: 0 } // start off-screen to measure
        : { position: 'relative', top: 'auto', left: 'auto', margin: 'auto' };

    return (
        <>
            <div className="collection-modal-overlay" onClick={onClose} style={containerStyle}>
                <div ref={menuRef} className="season-dropdown-menu lists-menu" onClick={(e) => e.stopPropagation()} style={menuStyle}>
                    <div className="dropdown-options">
                        <button 
                            className={`season-option ${inWatchlist ? 'active' : ''}`}
                            onClick={() => toggleItemInList("watchlist", item, type)}
                        >
                            <span className="season-option-text">My Watchlist</span>
                            {inWatchlist && <Check aria-hidden="true" size={16} className="active-tick" />}
                        </button>

                        {customLists.map(list => (
                            <button 
                                key={list.id}
                                className={`season-option ${activeLists.includes(list.id) ? 'active' : ''}`}
                                onClick={() => toggleItemInList(list.id, item, type)}
                            >
                                <span className="season-option-text">{list.name}</span>
                                {activeLists.includes(list.id) && <Check aria-hidden="true" size={16} className="active-tick" />}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        className="season-option create-list-option"
                        style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
                        onClick={() => setIsCreatingList(true)}
                    >
                        <span className="create-list-plus">+</span>
                        <span className="season-option-text">Create new list</span>
                    </button>
                </div>
            </div>
            {isCreatingList && (
                <ListActionDialog
                    action="create"
                    onClose={() => setIsCreatingList(false)}
                    onSubmit={handleCreateList}
                />
            )}
        </>
    );
};

export default ListModal;

