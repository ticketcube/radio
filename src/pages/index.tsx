import { useState } from "react";
import { useRouter } from "next/router";
import { useNowPlaying } from "@/hooks/useNowPlaying";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { useCompactLayout } from "@/hooks/useCompactLayout";
import { useIframeAutoResize } from "@/hooks/useIframeAutoResize";
import { SponsorBanner } from "@/components/player/SponsorBanner";
import { NowPlayingCard } from "@/components/player/NowPlayingCard";
import { ListenerMap } from "@/components/ListenerMap";
import { VibeCheckBar } from "@/components/VibeCheckBar";

function safeUrl(value: string | string[] | undefined): string | null {
    if (typeof value !== "string") return null;
    try {
        const u = new URL(value);
        return u.protocol === "https:" ? u.toString() : null;
    } catch {
        return null;
    }
}

export default function Home() {
    const router = useRouter();
    const bannerSrc = safeUrl(router.query.banner);
    const bannerLink = safeUrl(router.query.link);

    const { nowPlaying, loadError } = useNowPlaying();
    const { isPlaying, togglePlay } = useAudioPlayback(nowPlaying?.station.listen_url);
    const isCompact = useCompactLayout();
    const [flashColor, setFlashColor] = useState<string | null>(null);

    useIframeAutoResize();

    const handleVibeSubmit = (vibe: string, color: string) => {
        setFlashColor(color);
        setTimeout(() => setFlashColor(null), 1100);
    };

    const song = nowPlaying?.now_playing.song;
    const isLive = nowPlaying?.live?.is_live ?? false;
    const streamerName = nowPlaying?.live?.streamer_name;

    return (
        <div className={`bg-background ${isCompact ? "h-screen overflow-hidden p-2" : "min-h-screen"}`}>
            <div className={`mx-auto w-full ${isCompact ? "h-full flex flex-col justify-between max-w-2xl" : "container px-4 py-8 max-w-6xl"}`}>
                {!isCompact && <SponsorBanner bannerSrc={bannerSrc} bannerLink={bannerLink} />}

                <div className={`${isCompact ? "flex-1 flex flex-col min-h-0 space-y-2" : "space-y-6"}`}>
                    <NowPlayingCard
                        song={song}
                        isLive={isLive}
                        streamerName={streamerName}
                        loadError={loadError}
                        isPlaying={isPlaying}
                        onTogglePlay={togglePlay}
                        disabled={!nowPlaying}
                        compact={isCompact}
                    />

                    <div className={isCompact ? "flex-shrink-0" : ""}>
                        <VibeCheckBar
                            nowPlaying={song ? {
                                title: song.title,
                                artist: song.artist,
                                id: undefined
                            } : undefined}
                            onVibeSubmit={handleVibeSubmit}
                            compact={isCompact}
                        />
                    </div>

                    <div className={isCompact ? "flex-1 min-h-0" : ""}>
                        <ListenerMap flashColor={flashColor} compact={isCompact} />
                    </div>
                </div>
            </div>
        </div>
    );
}