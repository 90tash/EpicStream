/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { imageUrl } from "../utils/tmdb";
import CardCue from "./CardCue";

export default function CastCard({ person }) {
    return (
        <Link className="cast-card card-interaction" to={`/person/${person.id}`} state={{ person }}>
            <div className="cast-img-wrapper card-artwork">
                <img src={imageUrl(person.profile_path, "w185", "/avatar1.png")} alt="" loading="lazy" />
                <CardCue size={24} />
            </div>
            <div className="cast-info">
                <span className="cast-name">{person.name}</span>
                <span className="cast-character">{person.character}</span>
            </div>
        </Link>
    );
}
