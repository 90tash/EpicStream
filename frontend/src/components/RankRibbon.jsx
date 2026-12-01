/* eslint-disable react/prop-types */
export default function RankRibbon({ position, label }) {
    return (
        <span className="rank-ribbon" aria-hidden="true">
            {label && <span className="ribbon-text">{label}</span>}
            <span className="ribbon-number">{String(position).padStart(2, '0')}</span>
        </span>
    );
}
