export default function ReaderGazeZoneOverlay({ isTop, isBottom, topRef, bottomRef }) {
  return (
    <div className="gaze-zone-overlay overlay-reader">
      <div ref={topRef} className={`zone top-zone${isTop ? " active" : ""}`} />
      <div ref={bottomRef} className={`zone bottom-zone${isBottom ? " active" : ""}`} />
    </div>
  );
}
