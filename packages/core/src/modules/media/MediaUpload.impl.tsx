"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Flex } from "../../components/Flex.js";
import { Icon } from "../../components/Icon.js";
import { Media } from "../../components/Media.js";
import { Spinner } from "../../components/Spinner.js";
import { Text } from "../../components/Text.js";
import styles from "./MediaUpload.module.scss";
import { usePasteFiles } from "./paste.js";

let Compressor: any;

async function getCompressor() {
  if (!Compressor) {
    // Bundler-resolved dynamic import. compressorjs gets code-split
    // into its own chunk that only loads when MediaUpload actually
    // renders (the public entry React.lazy()'s the impl). No
    // webpackIgnore / turbopackIgnore — those leave a bare module
    // specifier in the runtime output, which browsers can't
    // resolve. (mod.default ?? mod) handles both CJS / ESM shapes.
    const mod = await import("compressorjs");
    Compressor = (mod as { default?: unknown }).default ?? mod;
  }
  return Compressor;
}

export interface MediaUploadProps extends Omit<React.ComponentProps<typeof Flex>, "ref"> {
  ref?: React.Ref<HTMLInputElement>;
  onFileUpload?: (file: File) => Promise<void>;
  compress?: boolean;
  aspectRatio?: string;
  className?: string;
  style?: React.CSSProperties;
  defaultPreviewImage?: string | null;
  emptyState?: React.ReactNode;
  quality?: number;
  /** Passed to `Media`: a `sizes` string, or a number as shorthand for a max width in px. */
  sizes?: string | number;
  children?: React.ReactNode;
  convertTypes?: string[];
  resizeMaxWidth?: number;
  resizeMaxHeight?: number;
  resizeWidth?: number;
  resizeHeight?: number;
  loading?: boolean;
  accept?: string;
  /**
   * Upload an image pasted from the clipboard while the zone has focus or the
   * pointer is over it. The spinner shows while it compresses and uploads.
   * Defaults to `true`.
   */
  pasteToUpload?: boolean;
}
/** Release the object URL held in `ref`, if any. */
const revokeObjectUrl = (ref: { current: string | null }) => {
  if (ref.current) {
    URL.revokeObjectURL(ref.current);
    ref.current = null;
  }
};

const MediaUpload = ({
  ref,
  onFileUpload,
  compress = true,
  aspectRatio = "16 / 9",
  quality = 0.8,
  convertTypes = ["image/png", "image/webp", "image/jpg"],
  emptyState = "Drag and drop or click to browse",
  resizeMaxWidth = 1920,
  resizeMaxHeight = 1920,
  resizeWidth = 1200,
  resizeHeight = 1200,
  loading = false,
  sizes,
  children,
  defaultPreviewImage = null,
  accept = "image/*",
  pasteToUpload = true,
  ...rest
}: MediaUploadProps) => {
  const [dragActive, setDragActive] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(defaultPreviewImage); // Use prop as initial state
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  // The object URL this component made for the current preview. Each one
  // holds its file in memory until revoked, and none ever was.
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (defaultPreviewImage) {
      revokeObjectUrl(objectUrlRef);
      setPreviewImage(defaultPreviewImage);
    }
  }, [defaultPreviewImage]);

  useEffect(() => () => revokeObjectUrl(objectUrlRef), []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelection = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  usePasteFiles(zoneRef, (files) => handleFiles(files), {
    enabled: pasteToUpload && !loading,
    scope: "focus",
  });

  const handleFiles = (files: FileList | File[]) => {
    const file = files[0];
    if (!file) return;

    if (file.type.startsWith("image/")) {
      // Show the spinner now: compressing a large paste can take a moment
      // before the upload itself starts.
      setUploading(true);
      revokeObjectUrl(objectUrlRef);
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      setPreviewImage(url);

      if (compress && file.type.startsWith("image/")) {
        compressImage(file);
      } else {
        uploadFile(file);
      }
    } else {
      console.warn("Unsupported file type:", file.type);
    }
  };

  const compressImage = async (file: File) => {
    const Compressor = (await getCompressor()).default ?? (await getCompressor());

    new Compressor(file, {
      convertTypes,
      quality,
      maxWidth: resizeMaxWidth,
      maxHeight: resizeMaxHeight,
      convertSize: 400 * 1024,
      width: resizeWidth,
      height: resizeHeight,
      success(compressedFile: File) {
        uploadFile(compressedFile);
      },
      error(err: unknown) {
        console.error("Compression error:", err);
        uploadFile(file);
      },
    });
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      if (onFileUpload) {
        await onFileUpload(file);
      }
    } catch (err) {
      // Nothing awaits this call, so a rejection would go unhandled.
      console.error("Upload error:", err);
    } finally {
      // A rejected upload used to leave the spinner up for good.
      setUploading(false);
    }
  };

  // The zone is the control that opens the picker, so the keyboard can
  // reach it: it was a bare div with a click handler, out of the Tab order.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleFileSelection();
    }
  };

  return (
    <Flex
      ref={zoneRef}
      style={{ isolation: "isolate", cursor: "pointer" }}
      transition="micro-medium"
      overflow="hidden"
      className={styles.container}
      aspectRatio={aspectRatio}
      fillWidth
      center
      border="neutral-medium"
      radius="l"
      role="button"
      tabIndex={0}
      onClick={(e: React.MouseEvent<HTMLDivElement>) => {
        // The picker's own click bubbles up here; it must not open it again.
        if (e.target === inputRef.current) return;
        handleFileSelection();
      }}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      {...rest}
    >
      {!loading && (
        <>
          {previewImage ? (
            <Media
              height={undefined}
              style={{
                filter: uploading ? "grayscale(1)" : "",
              }}
              sizes={sizes}
              src={previewImage ? previewImage : ""}
              alt="Preview of uploaded image"
            />
          ) : (
            <Flex fill center>
              <Icon name="plus" size="l" />
            </Flex>
          )}
        </>
      )}
      {children}
      <Flex
        className={styles.upload}
        zIndex={1}
        transition="micro-medium"
        position="absolute"
        fill
        padding="m"
        horizontal="center"
        vertical="center"
      >
        {uploading || loading ? (
          <Spinner size="l" />
        ) : (
          <Text className={styles.text} align="center">
            {emptyState}
          </Text>
        )}
      </Flex>
      <input
        type="file"
        ref={inputRef}
        accept={accept}
        style={{ display: "none" }}
        onChange={(e) => {
          if (e.target.files) {
            handleFiles(e.target.files);
          }
          // Clear the selection, or picking the same file again fires no
          // change event and nothing happens.
          e.target.value = "";
        }}
      />
    </Flex>
  );
};

MediaUpload.displayName = "MediaUpload";

export default MediaUpload;
