// src/components/containers/ReaderContainer.jsx
import { useRef, useCallback } from "react";
import ReaderView from "./ReaderView.jsx";
import ReaderGazeZoneOverlay from "../ReaderGazeZoneOverlay.jsx";
import GazeControls from "../buttons/GazeControls.jsx";
import { useIrisContext } from "../../iris/IrisManager.jsx";
import { useGazeZones } from "../../iris/hooks/useGazeZones.js";
import { useReaderGazeActions } from "../../iris/hooks/useReaderGazeActions.js";

// Tunable knobs for easing/scrolling behavior.
const SCROLL_STEP = 200;

export default function ReaderContainer({
  filePath,
  zoomPluginInstance,
  renderControls,
}) {
  const scrollContainerRef = useRef(null);
  const buttonRefs = {
    up: useRef(null),
    down: useRef(null),
  };
  const topZoneRef = useRef(null);
  const bottomZoneRef = useRef(null);
  const { irisEnabled, hasCalibrated } = useIrisContext();

  // The PDF viewer scrolls inside .rpv-core__inner-pages, so scroll that element directly.
  // (Browsers ignore wheel events created in code, so dispatching one never moved the page.)
  const scrollViewer = useCallback((offset) => {
    const host = scrollContainerRef.current;
    if (!host) return;
    const target = host.querySelector(".rpv-core__inner-pages") || host;
    target.scrollBy({ top: offset, behavior: "smooth" });
  }, []);

  const handleScrollUp = useCallback(() => {
    scrollViewer(-SCROLL_STEP);
  }, [scrollViewer]);

  const handleScrollDown = useCallback(() => {
    scrollViewer(SCROLL_STEP);
  }, [scrollViewer]);

  // Gaze zones: the top-right and bottom-right boxes the overlay draws around the scroll buttons
  const zone = useGazeZones({
    enabled: irisEnabled && hasCalibrated,
    zoneRefs: { top: topZoneRef, bottom: bottomZoneRef },
    dwellMs: 450,
  });
  const isTop = zone === "top";
  const isBottom = zone === "bottom";

  // Gaze-driven scroll actions with repeat
  useReaderGazeActions({
    zone,
    onScrollUp: handleScrollUp,
    onScrollDown: handleScrollDown,
    dwellDelayMs: 0,
    repeatDelayMs: 1000,
    repeatIntervalMs: 700,
  });

  const controls =
    typeof renderControls === "function"
      ? renderControls({
          onScrollUp: handleScrollUp,
          onScrollDown: handleScrollDown,
          isTop,
          isBottom,
          upRef: buttonRefs.up,
          downRef: buttonRefs.down,
        })
      : (
        <GazeControls
          onScrollUp={handleScrollUp}
          onScrollDown={handleScrollDown}
          upRef={buttonRefs.up}
          downRef={buttonRefs.down}
          isTopActive={isTop}
          isBottomActive={isBottom}
        />
      );

  return (
    <>
      <ReaderGazeZoneOverlay
        isTop={isTop}
        isBottom={isBottom}
        topRef={topZoneRef}
        bottomRef={bottomZoneRef}
      />
      <div className="reader-container">
        {/* Reader View */}
        <ReaderView
          filePath={filePath}
          zoomPluginInstance={zoomPluginInstance}
          scrollContainerRef={scrollContainerRef}
        />
      </div>
      {controls}
    </>
  );
}
