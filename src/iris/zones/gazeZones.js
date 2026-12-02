// Turns gaze points into named zones (e.g. "left", "top") for any page.
// A zone is the on-screen box it's drawn as, so what you see is what triggers.
// Switching zones, including leaving every zone, needs dwellMs of steady gaze,
// so one noisy prediction can't start or stop an action.

const noop = () => {};

// Keep points this far inside the viewport (px) when clamping.
const EDGE_INSET_PX = 2;

const isUsableRect = (rect) => Boolean(rect) && rect.width > 0 && rect.height > 0;

const containsPoint = (rect, x, y) =>
  x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

// Looking at a button in a corner often predicts a point past the screen edge.
// Pull it back inside so zones that touch the edge still catch it.
// clientWidth/clientHeight leave out scrollbars, like fixed-position boxes do.
function clampToViewport(x, y) {
  const { clientWidth, clientHeight } = document.documentElement;
  return {
    x: Math.min(Math.max(x, EDGE_INSET_PX), clientWidth - EDGE_INSET_PX),
    y: Math.min(Math.max(y, EDGE_INSET_PX), clientHeight - EDGE_INSET_PX),
  };
}

/**
 * Start tracking gaze zones.
 *
 * @param {Function} subscribeToGaze - Accepts a listener, returns an unsubscribe (e.g. addGazeListener).
 * @param {Object} callbacks
 * @param {Function} callbacks.onZoneChange - Called with the new zone name, or null once gaze leaves every zone.
 * @param {Object} options
 * @param {Function} options.getZoneRects - Returns { zoneName: DOMRect | null }, read on every gaze point.
 * @param {number} options.dwellMs - How long gaze must stay put before the zone switches.
 * @returns {Function} Stops tracking.
 */
export function startGazeZones(
  subscribeToGaze,
  { onZoneChange = noop } = {},
  { getZoneRects, dwellMs = 450 } = {},
) {
  if (typeof subscribeToGaze !== "function") {
    throw new Error("startGazeZones requires a subscribeToGaze function");
  }
  if (typeof getZoneRects !== "function") {
    throw new Error("startGazeZones requires a getZoneRects function");
  }

  let currentZone = null; // null = gaze is outside every zone
  let pendingZone; // undefined = no switch waiting on dwell
  let dwellTimer = null;

  const clearPending = () => {
    if (dwellTimer) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
    pendingZone = undefined;
  };

  const resolveZone = (x, y) => {
    const rects = getZoneRects() || {};
    for (const [zone, rect] of Object.entries(rects)) {
      if (isUsableRect(rect) && containsPoint(rect, x, y)) return zone;
    }
    return null;
  };

  const handleGaze = (data = {}) => {
    if (!Number.isFinite(data.x) || !Number.isFinite(data.y)) return;

    const { x, y } = clampToViewport(data.x, data.y);
    const zone = resolveZone(x, y);

    // Gaze is back where it was: drop any pending switch.
    if (zone === currentZone) {
      clearPending();
      return;
    }

    // Already waiting to switch to this zone.
    if (zone === pendingZone) return;

    clearPending();
    pendingZone = zone;
    dwellTimer = setTimeout(() => {
      currentZone = pendingZone;
      pendingZone = undefined;
      dwellTimer = null;
      onZoneChange(currentZone);
    }, dwellMs);
  };

  const unsubscribe = subscribeToGaze(handleGaze) || noop;

  return () => {
    clearPending();
    unsubscribe();
  };
}
