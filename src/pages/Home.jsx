import { useRef } from "react";

import { books } from "../data/books.js";

import HomeGazeZoneOverlay from "../components/HomeGazeZoneOverlay.jsx";
import HomeMasterContainer from "../components/HomeMasterContainer.jsx";

import { useIrisContext } from "../iris/IrisManager.jsx";
import { useGazeZones } from "../iris/hooks/useGazeZones.js";
import { useHomeNavigation } from "../iris/hooks/useHomeNavigation.js";
import { useHomeBackground } from "../iris/hooks/useHomeBackground.js";
import { useCenterReadZone } from "../iris/hooks/useCenterReadZone.js";
import { useHomeGazeActions } from "../iris/hooks/useHomeGazeActions.js";

export default function Home() {

  // Navigation
  const {
    selectedIndex,
    handleNext,
    handlePrev,
    triggerScrollWithRepeat,
    stopScrollRepeat,
  } = useHomeNavigation(books.length);

  // Background
  const bgClass = useHomeBackground(selectedIndex);

  // Center read-button zone
  const {
    centerZoneRef,
    centerZoneStyle,
    centerRect,
  } = useCenterReadZone();

  const { irisEnabled, hasCalibrated } = useIrisContext();

  // Gaze zone detection: each zone triggers inside the box the overlay draws
  const leftZoneRef = useRef(null);
  const rightZoneRef = useRef(null);
  const zone = useGazeZones({
    enabled: irisEnabled && hasCalibrated,
    zoneRefs: { center: centerZoneRef, left: leftZoneRef, right: rightZoneRef },
    dwellMs: 450,
  });
  const isLeft = zone === "left";
  const isCenter = zone === "center";
  const isRight = zone === "right";

  // Gaze-triggered actions
  useHomeGazeActions({
    zone,
    centerRect,
    handleNext,
    handlePrev,
    triggerScrollWithRepeat,
    stopScrollRepeat,
    centerDwellMs: 750,
    centerCooldownMs: 1200,
    centerRepeatDelayMs: 1200,
  });

  // Render
  return (
    <div className={`home background ${bgClass}`}>

      <HomeGazeZoneOverlay
        isLeft={isLeft}
        isCenter={isCenter}
        isRight={isRight}
        leftZoneRef={leftZoneRef}
        rightZoneRef={rightZoneRef}
        centerZoneRef={centerZoneRef}
        centerZoneStyle={centerZoneStyle}
      />

      <HomeMasterContainer
        isLeft={isLeft}
        isRight={isRight}
        selectedIndex={selectedIndex}
        onPrev={handlePrev}
        onNext={handleNext}
        books={books}
      />

    </div>
  );
}
