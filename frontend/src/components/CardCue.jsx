/* eslint-disable react/prop-types */
import { ArrowUpRight } from "lucide-react";
import Play from "@wonder-design/icons-react/icons/play";

export default function CardCue({ action = "open", size = 32 }) {
    return (
        <span className="card-cue" aria-hidden="true">
            {action === "play" ? <Play size={size} /> : <ArrowUpRight size={size} />}
        </span>
    );
}
