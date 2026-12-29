import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import styled, { css } from "styled-components";

export type TooltipPosition = "top" | "bottom";
export type TooltipAlign = "left" | "right" | "center";

interface CommonTooltipProps {
  message: string;
  onClose: () => void;
  position?: TooltipPosition;
  align?: TooltipAlign;
  width?: string;
  minWidth?: string;
  anchorRef?: RefObject<HTMLElement | null>;
}

interface FloatingCoordinates {
  top: number;
  left: number;
}

function getFloatingLeft(rect: DOMRect, align: TooltipAlign) {
  switch (align) {
    case "left":
      return rect.left + window.scrollX;
    case "right":
      return rect.right + window.scrollX;
    case "center":
      return rect.left + rect.width / 2 + window.scrollX;
  }
}

function getFloatingTransform(position: TooltipPosition, align: TooltipAlign) {
  const translateX =
    align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  const translateY = position === "top" ? "calc(-100% - 14px)" : "14px";

  return `translate(${translateX}, ${translateY})`;
}

function getAbsoluteVerticalStyles(position: TooltipPosition) {
  return position === "top"
    ? css`
        bottom: calc(100% + 14px);
      `
    : css`
        top: calc(100% + 14px);
      `;
}

function getAbsoluteHorizontalStyles(align: TooltipAlign) {
  switch (align) {
    case "left":
      return css`
        left: 0;
      `;
    case "right":
      return css`
        right: 0;
      `;
    case "center":
      return css`
        left: 50%;
        transform: translateX(-50%);
      `;
  }
}

interface TooltipContentProps {
  message: string;
  position: TooltipPosition;
  align: TooltipAlign;
  width: string;
  minWidth?: string;
  floating: boolean;
  floatingCoordinates: FloatingCoordinates | null;
  onClick: (e: React.MouseEvent) => void;
}

function TooltipContent({
  message,
  position,
  align,
  width,
  minWidth,
  floating,
  floatingCoordinates,
  onClick,
}: TooltipContentProps) {
  return (
    <TooltipContainer
      $position={position}
      $align={align}
      $width={width}
      $minWidth={minWidth}
      $floating={floating}
      $floatingCoordinates={floatingCoordinates}
      onClick={onClick}
    >
      <CloseButton onClick={onClick} aria-label="close">
        &times;
      </CloseButton>
      {message.replace(/\\n/g, "\n")}
      <Arrow $position={position} $align={align} />
    </TooltipContainer>
  );
}

interface FloatingTooltipMessageProps extends Omit<CommonTooltipProps, "anchorRef" | "onClose"> {
  anchorRef: RefObject<HTMLElement | null>;
  onClick: (e: React.MouseEvent) => void;
}

function FloatingTooltipMessage({
  message,
  onClick,
  position = "bottom",
  align = "right",
  width = "fit-content",
  minWidth,
  anchorRef,
}: FloatingTooltipMessageProps) {
  const [floatingCoordinates, setFloatingCoordinates] =
    useState<FloatingCoordinates | null>(null);

  const updateFloatingCoordinates = useCallback(() => {
    const rect = anchorRef.current?.getBoundingClientRect();

    if (
      !rect ||
      rect.bottom < 64 ||
      rect.top > window.innerHeight - 90
    ) {
      setFloatingCoordinates(null);
      return;
    }

    const rawLeft = getFloatingLeft(rect, align);
    const clampedLeft = Math.min(
      Math.max(rawLeft, 16 + window.scrollX),
      window.innerWidth - 16 + window.scrollX,
    );

    setFloatingCoordinates({
      top: (position === "top" ? rect.top : rect.bottom) + window.scrollY,
      left: clampedLeft,
    });
  }, [align, anchorRef, position]);

  useEffect(() => {
    const animationFrameIds = new Set<number>();
    const scheduleInitialSync = (remainingFrames: number) => {
      updateFloatingCoordinates();

      if (remainingFrames <= 0) {
        return;
      }

      const nextFrameId = window.requestAnimationFrame(() => {
        animationFrameIds.delete(nextFrameId);
        scheduleInitialSync(remainingFrames - 1);
      });

      animationFrameIds.add(nextFrameId);
    };

    const handleWindowLoad = () => {
      updateFloatingCoordinates();
    };

    let resizeObserver: ResizeObserver | null = null;

    window.addEventListener("resize", updateFloatingCoordinates);
    window.addEventListener("scroll", updateFloatingCoordinates, true);
    window.addEventListener("load", handleWindowLoad);

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        updateFloatingCoordinates();
      });

      if (anchorRef.current) {
        resizeObserver.observe(anchorRef.current);
      }

      resizeObserver.observe(document.body);
      resizeObserver.observe(document.documentElement);
    }

    const firstFrameId = window.requestAnimationFrame(() => {
      animationFrameIds.delete(firstFrameId);
      scheduleInitialSync(10);
    });
    animationFrameIds.add(firstFrameId);

    return () => {
      window.removeEventListener("resize", updateFloatingCoordinates);
      window.removeEventListener("scroll", updateFloatingCoordinates, true);
      window.removeEventListener("load", handleWindowLoad);
      resizeObserver?.disconnect();
      animationFrameIds.forEach((frameId) => {
        window.cancelAnimationFrame(frameId);
      });
    };
  }, [anchorRef, updateFloatingCoordinates]);

  if (typeof document === "undefined" || !floatingCoordinates) {
    return null;
  }

  const tooltipElement: ReactNode = (
    <TooltipContent
      message={message}
      position={position}
      align={align}
      width={width}
      minWidth={minWidth}
      floating
      floatingCoordinates={floatingCoordinates}
      onClick={onClick}
    />
  );

  return createPortal(tooltipElement, document.body);
}

export default function TooltipMessage({
  message,
  onClose,
  position = "bottom",
  align = "right",
  width = "fit-content",
  minWidth,
  anchorRef,
}: CommonTooltipProps) {
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onClose();
    },
    [onClose],
  );

  if (anchorRef !== undefined) {
    return (
      <FloatingTooltipMessage
        message={message}
        onClick={handleClick}
        position={position}
        align={align}
        width={width}
        minWidth={minWidth}
        anchorRef={anchorRef}
      />
    );
  }

  return (
    <TooltipContent
      message={message}
      position={position}
      align={align}
      width={width}
      minWidth={minWidth}
      floating={false}
      floatingCoordinates={null}
      onClick={handleClick}
    />
  );
}

const TOOLTIP_BG = "rgba(40, 40, 40, 0.9)";

const TooltipContainer = styled.div<{
  $position: TooltipPosition;
  $align: TooltipAlign;
  $width: string;
  $minWidth?: string;
  $floating: boolean;
  $floatingCoordinates: FloatingCoordinates | null;
}>`
  position: ${({ $floating }) => ($floating ? "fixed" : "absolute")};
  z-index: 30;
  width: ${({ $width }) => ($width === "fit-content" ? "max-content" : $width)};
  max-width: calc(100vw - 32px);
  ${({ $minWidth }) => $minWidth && `min-width: ${$minWidth};`}
  padding: 10px 26px 10px 16px;
  color: #fff;
  font-size: 12px;
  text-align: center;
  cursor: pointer;
  white-space: pre-line;
  line-height: 1.5;
  background-color: ${TOOLTIP_BG};
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);

  ${({ $floating, $floatingCoordinates, $position, $align }) =>
    $floating
      ? css`
          top: ${$floatingCoordinates?.top ?? 0}px;
          left: ${$floatingCoordinates?.left ?? 0}px;
          transform: ${getFloatingTransform($position, $align)};
        `
      : css`
          ${getAbsoluteVerticalStyles($position)}
          ${getAbsoluteHorizontalStyles($align)}
        `}
`;

const Arrow = styled.div<{ $position: TooltipPosition; $align: TooltipAlign }>`
  position: absolute;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;

  ${({ $position }) =>
    $position === "top"
      ? css`
          top: 100%;
          border-top: 6px solid ${TOOLTIP_BG};
        `
      : css`
          bottom: 100%;
          border-bottom: 6px solid ${TOOLTIP_BG};
        `}

  ${({ $align }) => {
    switch ($align) {
      case "left":
        return css`
          left: 14px;
        `;
      case "right":
        return css`
          right: 14px;
        `;
      case "center":
        return css`
          left: 50%;
          transform: translateX(-50%);
        `;
    }
  }}
`;

const CloseButton = styled.button`
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 28px;
  min-height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  transition: color 0.2s ease, background-color 0.2s ease;

  &:hover {
    color: #fff;
    background-color: rgba(255, 255, 255, 0.12);
  }
`;
