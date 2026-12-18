"use client";

import type React from "react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAdapters } from "../contexts/AdapterProvider.js";
import type { CSSUnit } from "../types.js";
import classNames from "../utils/cx.js";
import { cssLength } from "../utils/layoutClasses.js";
import { Column } from "./Column.js";
import { Flex } from "./Flex.js";
import { MediaVideoPlayer } from "./MediaVideoPlayer.js";
import { Row } from "./Row.js";
import { ScrollLock } from "./ScrollLock.js";
import { Skeleton } from "./Skeleton.js";

export interface MediaProps extends React.ComponentProps<typeof Flex> {
  aspectRatio?: string;
  /** A number is on the token scale (`320` is 20rem); a string is a CSS length (`"50svh"`). */
  height?: number | CSSUnit;
  alt?: string;
  loading?: boolean;
  objectFit?: CSSProperties["objectFit"];
  enlarge?: boolean;
  src: string;
  unoptimized?: boolean;
  sizes?: string | number;
  priority?: boolean;
  caption?: ReactNode;
  /**
   * Drop the intrinsic aspect ratio and let the media stretch to whatever box
   * it is in. Named `stretch` rather than `fill` because `fill` is a layout
   * prop on every Flex-derived component (fillWidth + fillHeight) and shadowing
   * it here meant `<Media fill />` did not do the one thing its name promised.
   */
  stretch?: boolean;
  fillWidth?: boolean;
  loop?: boolean;
  autoplay?: boolean;
  sound?: boolean;
  controls?: boolean;
  style?: CSSProperties;
  className?: string;
}

const Media = ({
  ref,
  src,
  alt = "",
  fillWidth = true,
  stretch = false,
  loading = false,
  enlarge = false,
  unoptimized = false,
  objectFit = "cover",
  sizes = "100vw",
  aspectRatio = "original",
  height,
  priority,
  caption,
  loop = true,
  autoplay = true,
  sound = false,
  controls = false,
  style,
  className,
  ...rest
}: MediaProps) => {
  const { Image } = useAdapters();
  // The enlarged view is drawn in a layer on <body>, not by transforming the
  // box where it sits: a scroll pane, an `overflow: hidden` card or any
  // transformed ancestor clipped the zoomed image to its own box (Mochio's
  // chat on iPhone), while only the backdrop covered the screen.
  // It opens at the media's own place and zooms on the next frame, and on
  // close zooms back before the layer goes.
  const [phase, setPhase] = useState<"idle" | "opening" | "open" | "closing">("idle");
  const isEnlarged = phase === "open";
  const shown = phase !== "idle";
  const [rect, setRect] = useState<DOMRect | null>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  const open = () => {
    if (!imageRef.current) return;
    setRect(imageRef.current.getBoundingClientRect());
    setPhase("opening");
  };

  const close = () => {
    // Measure again: the page may have moved under the layer.
    if (imageRef.current) setRect(imageRef.current.getBoundingClientRect());
    setPhase("closing");
  };

  const handleImageClick = () => {
    if (!canEnlarge || phase === "closing") return;
    if (shown) close();
    else open();
  };

  const handleOverlayClick = () => {
    if (shown) close();
  };

  useEffect(() => {
    if (phase === "opening") {
      const frame = requestAnimationFrame(() => setPhase("open"));
      return () => cancelAnimationFrame(frame);
    }
    if (phase === "open") {
      layerRef.current?.focus({ preventScroll: true });
    }
    if (phase === "closing") {
      const timer = window.setTimeout(() => {
        const hadFocus = layerRef.current?.contains(document.activeElement);
        setPhase("idle");
        setRect(null);
        if (hadFocus) imageRef.current?.focus({ preventScroll: true });
      }, 300);
      return () => window.clearTimeout(timer);
    }
  }, [phase]);

  const listening = phase === "opening" || phase === "open";
  // biome-ignore lint/correctness/useExhaustiveDependencies: `close` only reads refs and setters; listeners follow `listening`.
  useEffect(() => {
    if (!listening) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    const handleWheel = () => close();

    document.addEventListener("keydown", handleEscape);
    window.addEventListener("wheel", handleWheel, { passive: true });

    return () => {
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [listening]);

  const layerTransform = () => {
    if (!rect || !isEnlarged || !rect.width || !rect.height || typeof window === "undefined")
      return "translate(0, 0) scale(1)";
    const scale = Math.min(window.innerWidth / rect.width, window.innerHeight / rect.height) * 0.9;
    const translateX = (window.innerWidth - rect.width) / 2 - rect.left;
    const translateY = (window.innerHeight - rect.height) / 2 - rect.top;
    return `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  };

  const isYouTubeVideo = (url: string) => {
    const youtubeRegex =
      /(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    return youtubeRegex.test(url);
  };

  const getYouTubeEmbedUrl = (url: string) => {
    const match = url.match(
      /(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    );
    if (!match) return "";

    const id = match[1];
    let embedUrl = `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;

    if (!controls) embedUrl += "&controls=0";
    if (autoplay) embedUrl += "&autoplay=1";
    if (!sound) embedUrl += "&mute=1";
    if (loop) embedUrl += `&loop=1&playlist=${id}`;

    return embedUrl;
  };

  const isVideoUrl = (url: string) => {
    const videoExtensions = /\.(mp4|webm|mov|avi|ogv|m4v|mkv|flv|wmv|3gp|3g2)(\?.*)?$/i;
    return videoExtensions.test(url);
  };

  const isVideo = isVideoUrl(src);
  const isYouTube = isYouTubeVideo(src);
  const useCustomVideoControls = isVideo && controls;
  const canEnlarge = enlarge && !useCustomVideoControls;
  const resolvedSizes =
    typeof sizes === "number" ? `(max-width: ${sizes}px) 100vw, ${sizes}px` : sizes;

  const renderContent = (enlarged: boolean) => (
    <>
      {loading && <Skeleton shape="block" radius={rest.radius} />}
      {!loading && isVideo && useCustomVideoControls && (
        <MediaVideoPlayer
          src={src}
          autoplay={autoplay}
          loop={loop}
          muted={!sound}
          objectFit={objectFit}
        />
      )}
      {!loading && isVideo && !useCustomVideoControls && (
        <video
          src={src}
          autoPlay={autoplay}
          loop={loop}
          muted={!sound}
          playsInline
          style={{
            width: "100%",
            height: "100%",
            objectFit: objectFit,
          }}
        />
      )}
      {!loading && isYouTube && (
        <iframe
          width="100%"
          height="100%"
          src={getYouTubeEmbedUrl(src)}
          title={alt || "YouTube video"}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{
            objectFit: objectFit,
          }}
        />
      )}
      {!loading && !isVideo && !isYouTube && (
        <Image
          src={src}
          alt={alt}
          sizes={enlarged ? "100vw" : resolvedSizes}
          priority={priority}
          unoptimized={unoptimized}
          fill={stretch || !aspectRatio}
          width={stretch ? undefined : 0}
          height={stretch ? undefined : 0}
          style={{
            objectFit: objectFit,
            aspectRatio: stretch ? undefined : aspectRatio,
            width: aspectRatio ? "100%" : undefined,
            height: aspectRatio ? "100%" : undefined,
          }}
        />
      )}
    </>
  );

  const mediaBox = (
    <Column
      ref={imageRef}
      fillWidth={fillWidth}
      overflow="hidden"
      zIndex={0}
      margin="0"
      style={{
        // An enlargeable box takes focus, so it leaves the outline to
        // `focus-ring` (keyboard focus only); an inline `outline: none`
        // would beat that class and hide the ring.
        outline: canEnlarge ? undefined : "none",
        isolation: "isolate",
        height:
          aspectRatio === "original"
            ? undefined
            : aspectRatio
              ? ""
              : height
                ? cssLength(height)
                : "100%",
        aspectRatio: aspectRatio === "original" ? undefined : aspectRatio,
        // Its place is kept while the layer on <body> shows it enlarged.
        visibility: shown ? "hidden" : undefined,
        ...style,
      }}
      onClick={handleImageClick}
      // An image that enlarges is a button: reachable with Tab, opened with
      // Enter or Space, and closed the same way or with Escape.
      role={canEnlarge ? "button" : undefined}
      tabIndex={canEnlarge ? 0 : undefined}
      aria-expanded={canEnlarge ? shown : undefined}
      aria-label={canEnlarge ? (alt ? `Enlarge image: ${alt}` : "Enlarge image") : undefined}
      onKeyDown={
        canEnlarge
          ? (event: React.KeyboardEvent<HTMLDivElement>) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleImageClick();
              }
            }
          : undefined
      }
      className={classNames(
        canEnlarge ? "cursor-zoom-in" : undefined,
        canEnlarge && "focus-ring",
        className,
      )}
      {...rest}
    >
      {renderContent(false)}
    </Column>
  );

  return (
    <>
      <ScrollLock enabled={shown} />
      {shown &&
        canEnlarge &&
        rect &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <Flex
              position="fixed"
              background="overlay"
              pointerEvents="auto"
              onClick={handleOverlayClick}
              // Pinned to all four edges rather than 100vw by 100vh: `vh` is
              // the tallest a phone's viewport gets, so the overlay ran under
              // the browser's toolbar, and `vw` counts a desktop scrollbar.
              top="0"
              left="0"
              right="0"
              bottom="0"
              zIndex={9}
              cursor="interactive"
              className="cursor-interactive"
              data-media-backdrop=""
              style={{
                backdropFilter: "blur(0.5rem)",
                opacity: isEnlarged ? 1 : 0,
                transition: "opacity 0.3s ease-in-out",
              }}
            />
            <Column
              ref={layerRef}
              position="fixed"
              overflow="hidden"
              zIndex={10}
              radius={isEnlarged ? undefined : rest.radius}
              role="button"
              tabIndex={0}
              aria-label="Close enlarged image"
              onClick={handleOverlayClick}
              onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleOverlayClick();
                }
              }}
              className="cursor-zoom-out"
              data-media-enlarged=""
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                outline: "none",
                transform: layerTransform(),
                transition: "transform 0.3s ease-in-out",
              }}
            >
              {renderContent(true)}
            </Column>
          </>,
          document.body,
        )}
      {caption ? (
        // The figure holds the media and its caption, which must sit inside
        // it to describe it. It used to be the media box itself, with the
        // caption rendered after it, outside. It draws no box of its own
        // (`display: contents`), so the two lay out exactly as they did.
        <figure style={{ display: "contents" }}>
          {mediaBox}
          <Row
            as="figcaption"
            fillWidth
            textVariant="label-default-s"
            onBackground="neutral-weak"
            paddingY="12"
            paddingX="24"
            horizontal="center"
            align="center"
          >
            {caption}
          </Row>
        </figure>
      ) : (
        mediaBox
      )}
    </>
  );
};

Media.displayName = "Media";

export { Media };
