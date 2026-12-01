import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ListModal from '../components/ListModal';
import NetworkBrowse from '../components/NetworkBrowse';
import TrailerModal from '../components/TrailerModal';
import useTrailer from '../hooks/useTrailer';

export default function NetworksPage() {
    const navigate = useNavigate();
    const [listModalItem, setListModalItem] = useState(null);
    const { selectedTrailer, handleWatchTrailer, closeTrailer } = useTrailer();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <main className="browse-page networks-page">
                <NetworkBrowse
                    openDetails={(item) => navigate(`/${item.media_type}/${item.id}`, { state: { movie: item, type: item.media_type } })}
                    openWatch={(item) => navigate(`/watch/${item.media_type}/${item.id}`)}
                    onAddToList={setListModalItem}
                    onWatchTrailer={handleWatchTrailer}
                    activeListItem={listModalItem?.item}
                />
            </main>
            {listModalItem && (
                <ListModal item={listModalItem.item} anchorRect={listModalItem.rect}
                    onClose={() => setListModalItem(null)} />
            )}
            <TrailerModal trailer={selectedTrailer} onClose={closeTrailer} />
        </>
    );
}
