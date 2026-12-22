const YOUTUBE =
  /(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
const VIDEO = /\.(mp4|webm|mov|avi|ogv|m4v|mkv|flv|wmv|3gp|3g2)(\?.*)?$/i;

/** The video id in a YouTube URL, or `null`. */
export const youTubeId = (url: string): string | null => YOUTUBE.exec(url)?.[1] ?? null;

/** Whether `Media` plays the URL as a video file. */
export const isVideoUrl = (url: string): boolean => VIDEO.test(url);
