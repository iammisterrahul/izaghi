"use client";

import { useRef } from "react";
import { reel, site } from "@/lib/content";
import { Icon } from "./brand/Icon";

export function ReelButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const open = () => {
    dialog.current?.showModal();
    video.current?.play().catch(() => {});
  };
  const close = () => {
    video.current?.pause();
    dialog.current?.close();
  };

  return (
    <>
      <button type="button" className="reel-play" onClick={open} data-magnetic data-cursor="Play">
        <Icon name="play" />
        Play reel
      </button>
      <dialog
        ref={dialog}
        className="reel-dialog"
        aria-label={reel.title}
        onClose={() => video.current?.pause()}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <button type="button" className="reel-close" onClick={close} aria-label="Close showreel">
          ×
        </button>
        {reel.src ? (
          <video ref={video} src={reel.src} poster={reel.poster} controls playsInline preload="none" />
        ) : (
          <div className="reel-dialog-empty">
            <p className="kicker">Showreel {site.founded}</p>
            <p className="h2">
              Now <em>in the edit.</em>
            </p>
            <p className="lede">Our reel is being cut. Write to {site.email} for a private screening.</p>
          </div>
        )}
      </dialog>
    </>
  );
}
