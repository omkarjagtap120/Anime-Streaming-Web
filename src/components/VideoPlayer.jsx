'use client';

import { useRef, useEffect, useCallback } from 'react';
import Artplayer from 'artplayer';
import { renderToString } from 'react-dom/server';
import { SkipBack, SkipForward, Play, Pause, Maximize, Minimize } from 'lucide-react';

export default function VideoPlayer({ src, title, animeId, currentEpisode }) {
  const playerRef = useRef(null);
  const artPlayerInstance = useRef(null);

  const qualities = ['360p', '480p', '720p', '1080p'];

  const updateVideoUrl = useCallback((quality) => {
    return `/api/secure-video?animeId=${animeId}&episodeId=${currentEpisode}&quality=${quality}`;
  }, [animeId, currentEpisode]);

  useEffect(() => {
    if (!playerRef.current) return;

    const initialQuality = qualities.find((q) => src.includes(q)) || '360p';

    artPlayerInstance.current = new Artplayer({
      container: playerRef.current,
      url: src,
      title: title,
      autoSize: true,
      fullscreen: true,
      fullscreenWeb: true,
      hotkey: true,
      theme: '#10b981',
      icons: {
        play: renderToString(<Play className="w-6 h-6" />),
        pause: renderToString(<Pause className="w-6 h-6" />),
        fullscreenOn: renderToString(<Maximize className="w-5 h-5" />),
        fullscreenOff: renderToString(<Minimize className="w-5 h-5" />),
      },
      controls: [
        {
          name: 'backward',
          html: renderToString(<SkipBack className="w-6 h-6" />),
          position: 'left',
          click: () => {
            const newTime = Math.max(artPlayerInstance.current.currentTime - 10, 0);
            artPlayerInstance.current.currentTime = newTime;
          },
        },
        {
          name: 'forward',
          html: renderToString(<SkipForward className="w-6 h-6" />),
          position: 'left',
          click: () => {
            const newTime = Math.min(artPlayerInstance.current.currentTime + 10, artPlayerInstance.current.duration);
            artPlayerInstance.current.currentTime = newTime;
          },
        },
      ],
      quality: qualities.map((quality) => ({
        default: quality === initialQuality,
        html: quality,
        url: updateVideoUrl(quality),
      })),
    });

    // Custom styles
    const player = artPlayerInstance.current;
    const { $player } = player.template;

    $player.classList.add('rounded-lg', 'overflow-hidden', 'shadow-lg');

    const controlsBar = $player.querySelector('.art-controls');
    if (controlsBar) {
      controlsBar.classList.add('bg-gradient-to-t', 'from-black/80', 'to-transparent', 'backdrop-blur-sm');
    }

    const buttons = $player.querySelectorAll('.art-control');
    buttons.forEach(button => {
      button.classList.add('text-white', 'hover:text-green-400', 'transition-colors');
    });

    const volumePanel = $player.querySelector('.art-volume-panel');
    if (volumePanel) {
      volumePanel.classList.add('bg-black/60', 'backdrop-blur-sm', 'rounded-t-lg');
    }

    const settingsPanel = $player.querySelector('.art-settings');
    if (settingsPanel) {
      settingsPanel.classList.add('bg-black/60', 'backdrop-blur-sm', 'rounded-lg');
    }

    // Customize the play button
    const playButton = $player.querySelector('.art-control-play');
    if (playButton) {
      playButton.classList.add('bg-green-500', 'hover:bg-green-400', 'rounded-full', 'p-3', 'transition-colors');
    }

    // Style the progress bar
    const progress = $player.querySelector('.art-progress');
    if (progress) {
      progress.style.setProperty('--theme', '#10b981');
    }

    return () => {
      if (artPlayerInstance.current) {
        artPlayerInstance.current.destroy();
      }
    };
  }, [src, title, updateVideoUrl, animeId, currentEpisode]);

  return (
    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
      <div ref={playerRef} className="w-full h-full"></div>
    </div>
  );
}

