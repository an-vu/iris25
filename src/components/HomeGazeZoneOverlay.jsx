export default function HomeGazeZoneOverlay({
  isLeft,
  isCenter,
  isRight,
  leftZoneRef,
  rightZoneRef,
  centerZoneRef,
  centerZoneStyle
}) {
  return (
    <div className="gaze-zone-overlay overlay-home">
      <div ref={leftZoneRef} className={`zone left-zone${isLeft ? " active" : ""}`} />

      <div
        ref={centerZoneRef}
        className={`zone center-zone${isCenter ? " active" : ""}`}
        style={
          centerZoneStyle
            ? {
                ...centerZoneStyle,
                position: "absolute",
                flex: "0 0 auto",
                transform: "none",
              }
            : undefined
        }
      />

      <div ref={rightZoneRef} className={`zone right-zone${isRight ? " active" : ""}`} />
    </div>
  );
}
