import { create } from "zustand";
import toast from "react-hot-toast";
import { getWatchlist, addToWatchlist, removeFromWatchlist } from "../utils/watchlist";

export const useWatchlistStore = create((set, get) => ({
    watchlist: getWatchlist(),
    
    toggleItem: (item, type) => {
        const id = Number(item.id);
        const inList = get().watchlist.some(i => i.id === id);
        
        const watchlist = inList ? removeFromWatchlist(id) : addToWatchlist(item, type);
        if (!watchlist) {
            toast.error("Could not update My Watchlist.");
            return;
        }

        set({ watchlist });
        toast.success(inList ? "Removed from My Watchlist" : "Added to My Watchlist");
    },
    
    isItemInList: (id) => {
        return get().watchlist.some(item => item.id === Number(id));
    }
}));
