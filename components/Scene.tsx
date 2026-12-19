import type { Controls } from "@/lib/useExhibition";

export default function Scene({ canvas, ready, mode }: Controls) {
  return (
    <div className="room">
      <canvas
        aria-label="Walk through nine digital marketing exhibits"
        ref={canvas}
        className={ready && mode === "walk" ? "rendered" : ""}
      />
      {mode === "unsupported" ? (
        <div className="scene-status" role="alert">
          The 3D gallery needs WebGL 2. Check hardware acceleration in your browser.
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      ) : (
        !ready && (
          <div className="scene-status mono" role="status">
            Loading 3D gallery
          </div>
        )
      )}
    </div>
  );
}
