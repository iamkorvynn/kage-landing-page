/** Shared, mutable scroll state written by the DOM layer, read by the renderer. */
export const scrollState = {
  progress: 0, // whole page 0..1
  pointerX: 0, // -1..1
  pointerY: 0,
  reduced: false,
  paused: false, // user pressed Pause motion
}
