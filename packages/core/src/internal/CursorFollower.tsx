"use client";

import type React from "react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Flex } from "../components/Flex.js";
import { composeTransform, translateTransform } from "../utils/layoutClasses.js";
import styles from "./CursorFollower.module.scss";
import { cannotHover } from "./pointer.js";

export type CursorPlacement =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface CursorFollowerProps extends React.ComponentProps<typeof Flex> {
  trigger?: ReactNode;
  overlay?: ReactNode;
  /**
   * Which side of the pointer the card sits on; `"bottom-left"` by default.
   * The card is pinned to the pointer, so it takes corners rather than the
   * start/end alignments a floating element anchored to a trigger uses.
   */
  placement?: CursorPlacement;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Where the card starts on one axis: before, after or centred on the pointer,
 * kept 8px inside the window. In CSS, where 100% is the card's own size, so
 * nothing has to be measured.
 */
const alongPointer = (at: number, before: boolean, after: boolean, room: number) =>
  `clamp(8px, ${at}px${before ? " - 100%" : after ? "" : " - 50%"}, max(8px, ${room - 8}px - 100%))`;

const CursorFollower = ({
  ref,
  trigger,
  overlay,
  placement = "bottom-left",
  className,
  style,
  translateX,
  translateY,
  ...flex
}: CursorFollowerProps) => {
  const [isHovering, setIsHovering] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  useImperativeHandle(ref, () => cardRef.current as HTMLDivElement);

  useEffect(() => {
    setIsTouchDevice(cannotHover());
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isHovering && !isTouchDevice) {
        setMousePosition({ x: e.clientX, y: e.clientY });
      }
    },
    [isHovering, isTouchDevice],
  );

  useEffect(() => {
    if (!isTouchDevice) {
      document.addEventListener("mousemove", handleMouseMove);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
      };
    }
  }, [handleMouseMove, isTouchDevice]);

  // Create a portal container if it doesn't exist
  useEffect(() => {
    if (typeof document !== "undefined") {
      let portalContainer = document.getElementById("cursor-card-portal");
      if (!portalContainer) {
        portalContainer = document.createElement("div");
        portalContainer.id = "cursor-card-portal";
        document.body.appendChild(portalContainer);
      }
    }

    return () => {
      if (typeof document !== "undefined") {
        const portalContainer = document.getElementById("cursor-card-portal");
        if (portalContainer && portalContainer.childNodes.length === 0) {
          document.body.removeChild(portalContainer);
        }
      }
    };
  }, []);

  return (
    <>
      {trigger && (
        <Flex
          ref={triggerRef}
          onMouseEnter={(event) => {
            if (isTouchDevice) return;
            setMousePosition({ x: event.clientX, y: event.clientY });
            setIsHovering(true);
          }}
          onMouseLeave={() => !isTouchDevice && setIsHovering(false)}
        >
          {trigger}
        </Flex>
      )}
      {isHovering &&
        !isTouchDevice &&
        typeof document !== "undefined" &&
        createPortal(
          <Flex
            zIndex={10}
            position="fixed"
            top="0"
            left="0"
            pointerEvents="none"
            ref={cardRef}
            className={`${styles.fadeIn} ${className || ""}`}
            style={{
              isolation: "isolate",
              // The cursor position, then a translate prop on top of it,
              // which this transform used to replace.
              transform: composeTransform(
                `translate(${alongPointer(mousePosition.x, placement.includes("left"), placement.includes("right"), document.documentElement.clientWidth)}, ${alongPointer(mousePosition.y, placement.includes("top"), placement.includes("bottom"), document.documentElement.clientHeight)})`,
                translateTransform(translateX, translateY),
              ),
              ...style,
            }}
            {...flex}
          >
            {overlay}
          </Flex>,
          document.getElementById("cursor-card-portal") || document.body,
        )}
    </>
  );
};

CursorFollower.displayName = "CursorFollower";

export { CursorFollower };
