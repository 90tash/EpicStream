/* eslint-disable react/prop-types */
import { ArrowUpRight } from "lucide-react";
import { PlayIcon as Play } from "@phosphor-icons/react/dist/csr/Play";

export default function CardCue({ action = "open", size = 32 }) {
    return (
        <span className="card-cue" aria-hidden="true">
            {action === "play" ? <Play aria-hidden="true" size={size} /> : <ArrowUpRight size={size} />}
        </span>
    );
}
