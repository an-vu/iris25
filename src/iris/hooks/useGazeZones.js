import { useEffect, useRef, useState } from "react";
import { addGazeListener } from "../webgazerManager.js";
import { startGazeZones } from "../zones/gazeZones.js";

/**
 * Converts gaze into the zone the user is looking at.
 * Pass the refs of the elements each zone is drawn as, e.g. { left: leftRef, right: rightRef }.
 * Returns the zone name, or null when gaze is outside every zone.
 */
export function useGazeZones({ enabled = true, zoneRefs, dwellMs = 450 }) {
  const [zone, setZone] = useState(null);
  const zoneRefsRef = useRef(zoneRefs);

  useEffect(() => {
    zoneRefsRef.current = zoneRefs;
  });

  useEffect(() => {
    if (!enabled) return undefined;

    // Read each zone's box on every gaze point, so zones that move or resize stay accurate.
    const getZoneRects = () =>
      Object.fromEntries(
        Object.entries(zoneRefsRef.current || {}).map(([name, ref]) => [
          name,
          ref?.current?.getBoundingClientRect() ?? null,
        ]),
      );

    const dispose = startGazeZones(
      addGazeListener,
      { onZoneChange: setZone },
      { getZoneRects, dwellMs },
    );

    return () => {
      dispose();
      setZone(null);
    };
  }, [enabled, dwellMs]);

  return zone;
}
