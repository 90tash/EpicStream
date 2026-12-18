import { create } from "zustand";
import toast from "react-hot-toast";
import { useWatchlistStore } from "./watchlist";

const CUSTOM_LISTS_KEY = "epicstream_custom_lists";

const getCustomLists = () => {
    try {
        return JSON.parse(localStorage.getItem(CUSTOM_LISTS_KEY) || "[]");
    } catch (e) {
        console.error("Error reading custom lists:", e);
        return [];
    }
};

const saveCustomLists = (lists) => {
    try {
        localStorage.setItem(CUSTOM_LISTS_KEY, JSON.stringify(lists));
        return true;
    } catch (e) {
        console.error("Error saving custom lists:", e);
        return false;
    }
};

const listItem = (item, type) => ({
    id: Number(item.id),
    title: item.title || item.name,
    poster_path: item.poster_path,
    backdrop_path: item.backdrop_path,
    vote_average: item.vote_average,
    release_date: item.release_date,
    first_air_date: item.first_air_date,
    type,
    timestamp: Date.now()
});

const writeError = "Could not save your list changes.";

export const useCustomListsStore = create((set, get) => ({
    customLists: getCustomLists(),

    createList: (name, { item, type } = {}) => {
        const currentLists = get().customLists;
        // Maximum of 15 lists total (14 custom lists + 1 default watchlist)
        if (currentLists.length >= 14) {
            return { success: false, error: "Maximum limit of 15 lists reached." };
        }
        
        const trimmed = name.trim();
        if (!trimmed) {
            return { success: false, error: "List name cannot be empty." };
        }
        if (trimmed.length > 50) {
            return { success: false, error: "List name must be 50 characters or less." };
        }

        const nameExists = currentLists.some(
            (l) => l.name.toLowerCase() === trimmed.toLowerCase() || trimmed.toLowerCase() === "my watchlist"
        );
        if (nameExists) {
            return { success: false, error: "A list with this name already exists." };
        }

        const newList = {
            id: "list_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
            name: trimmed,
            items: item ? [listItem(item, type)] : []
        };

        const updated = [...currentLists, newList];
        if (!saveCustomLists(updated)) return { success: false, error: writeError };
        set({ customLists: updated });
        toast.success(item ? `Created “${trimmed}” and added the title` : `Created “${trimmed}”`);
        return { success: true, list: newList };
    },

    deleteList: (id) => {
        const currentLists = get().customLists;
        const list = currentLists.find((entry) => entry.id === id);
        if (!list) return { success: false, error: "This list no longer exists." };
        const updated = currentLists.filter(l => l.id !== id);
        if (!saveCustomLists(updated)) return { success: false, error: writeError };
        set({ customLists: updated });
        toast.success(`Deleted “${list.name}”`);
        return { success: true };
    },

    moveList: (id, direction) => {
        const currentLists = get().customLists;
        const index = currentLists.findIndex(l => l.id === id);
        if (index === -1) return;
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= currentLists.length) return;
        
        const updated = [...currentLists];
        const [movedList] = updated.splice(index, 1);
        updated.splice(targetIndex, 0, movedList);
        
        if (!saveCustomLists(updated)) {
            toast.error(writeError);
            return;
        }
        set({ customLists: updated });
        toast.success("List order updated", { id: "list-order" });
    },

    renameList: (id, newName) => {
        const trimmed = newName.trim();
        if (!trimmed) {
            return { success: false, error: "List name cannot be empty." };
        }
        if (trimmed.length > 50) {
            return { success: false, error: "List name must be 50 characters or less." };
        }

        const currentLists = get().customLists;
        const list = currentLists.find((entry) => entry.id === id);
        if (!list) return { success: false, error: "This list no longer exists." };
        if (list.name === trimmed) return { success: true };
        const nameExists = currentLists.some(
            (l) => l.id !== id && (l.name.toLowerCase() === trimmed.toLowerCase() || trimmed.toLowerCase() === "my watchlist")
        );
        if (nameExists) {
            return { success: false, error: "A list with this name already exists." };
        }

        const updated = currentLists.map(l => l.id === id ? { ...l, name: trimmed } : l);
        if (!saveCustomLists(updated)) return { success: false, error: writeError };
        set({ customLists: updated });
        toast.success(`Renamed list to “${trimmed}”`);
        return { success: true };
    },

    toggleItemInList: (listId, item, type) => {
        if (listId === "watchlist") {
            useWatchlistStore.getState().toggleItem(item, type);
            return;
        }

        const currentLists = get().customLists;
        const listIndex = currentLists.findIndex(l => l.id === listId);
        if (listIndex === -1) return;

        const list = currentLists[listIndex];
        const itemId = Number(item.id);
        const exists = list.items.some(i => i.id === itemId);

        const updatedItems = exists
            ? list.items.filter(i => i.id !== itemId)
            : [listItem(item, type), ...list.items];

        const updatedLists = [...currentLists];
        updatedLists[listIndex] = { ...list, items: updatedItems };
        if (!saveCustomLists(updatedLists)) {
            toast.error(writeError);
            return;
        }
        set({ customLists: updatedLists });
        toast.success(exists ? `Removed from “${list.name}”` : `Added to “${list.name}”`);
    },

    isItemInList: (listId, itemId) => {
        if (listId === "watchlist") {
            return useWatchlistStore.getState().isItemInList(itemId);
        }
        const list = get().customLists.find(l => l.id === listId);
        return list ? list.items.some(i => i.id === Number(itemId)) : false;
    },

    getListsForItem: (itemId) => {
        const itemNumId = Number(itemId);
        const inWatchlist = useWatchlistStore.getState().isItemInList(itemNumId);
        const matchingLists = [];
        if (inWatchlist) {
            matchingLists.push("watchlist");
        }
        get().customLists.forEach(list => {
            if (list.items.some(i => i.id === itemNumId)) {
                matchingLists.push(list.id);
            }
        });
        return matchingLists;
    }
}));
