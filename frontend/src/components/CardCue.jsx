/* eslint-disable react/prop-types */
import { ArrowUpRight, Play } from "lucide-react";

export default function CardCue({ action = "open", size = 32 }) {
    return (
        <span className="card-cue" aria-hidden="true">
            {action === "play" ? <Play size={size} fill="currentColor" /> : <ArrowUpRight size={size} />}
        </span>
    );
}
