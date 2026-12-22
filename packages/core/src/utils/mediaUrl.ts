const YOUTUBE =
  /(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
const VIDEO = /\.(mp4|webm|mov|avi|ogv|m4v|mkv|flv|wmv|3gp|3g2)(\?.*)?$/i;

/** The video id in a YouTube URL, or `null`. */
export const youTubeId = (url: string): string | null => YOUTUBE.exec(url)?.[1] ?? null;

/** Whether `Media` plays the URL as a video file. */
export const isVideoUrl = (url: string): boolean => VIDEO.test(url);

/**
 * The browser fetches an image without a click, so text a model wrote could
 * send what it knows to another server in an image's address. By default only
 * a path on the app's own site loads: no scheme, no other host
 * (`//host`, `/\host`), and no query, which could name a host to an image
 * proxy such as `/_next/image?url=`.
 */
export function isOwnPath(src: string): boolean {
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.includes("?")) return false;
  try {
    return new URL(src, "https://own.invalid").origin === "https://own.invalid";
  } catch {
    return false;
  }
}
