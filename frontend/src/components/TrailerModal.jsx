/* eslint-disable react/prop-types */
import { XIcon as Close } from "@phosphor-icons/react/dist/csr/X";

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
                    <span className="trailer-modal-title">{trailer.name || "Trailer"}</span>
                    <button
                        type="button"
                        className="trailer-modal-close-btn"
                        onClick={onClose}
                        aria-label="Close trailer modal"
                    >
                        <Close aria-hidden="true" size={20} />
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
