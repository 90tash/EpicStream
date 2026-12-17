/* eslint-disable react/prop-types */
import Close from "@wonder-design/icons-react/icons/close";

export default function TrailerModal({ trailer, onClose }) {
    if (!trailer) return null;

    return (
        <div
            className="trailer-modal-overlay"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="Trailer Video Modal"
        >
            <div className="trailer-modal-container" onClick={(e) => e.stopPropagation()}>
                <div className="trailer-modal-header">
                    <button
                        type="button"
                        className="trailer-modal-close-btn"
                        onClick={onClose}
                        aria-label="Close trailer modal"
                    >
                        <Close size={20} />
                    </button>
                </div>
                <div className="trailer-modal-content">
                    <div className="trailer-video-responsive">
                        <iframe
                            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
                            title={trailer.name || "Trailer"}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
