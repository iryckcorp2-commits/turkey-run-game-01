// Keyboard and mouse/touch input. Jump is Space, ArrowUp or W, or a click
// or tap. Duck is ArrowDown or S. Enter or Space confirms on the title and
// end screens. P pauses, M toggles sound.

export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  const keys = new Set();
  let queued = 0;

  function keyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      queued |= ACTION_JUMP | ACTION_CONFIRM;
      keys.add('jump');
      event.preventDefault();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      keys.add('duck');
      event.preventDefault();
    } else if (code === 'Enter') {
      queued |= ACTION_CONFIRM;
    } else if (code === 'KeyP') {
      queued |= ACTION_PAUSE;
    } else if (code === 'KeyM') {
      queued |= ACTION_MUTE;
    }
  }

  function keyUp(event) {
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') keys.delete('jump');
    if (code === 'ArrowDown' || code === 'KeyS') keys.delete('duck');
  }

  function pointerDown(event) {
    queued |= ACTION_JUMP | ACTION_CONFIRM;
    event.preventDefault();
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    /** Jump held down this frame (for variable jump height). */
    get jumping() {
      return keys.has('jump');
    },
    /** Duck held down this frame. */
    get ducking() {
      return keys.has('duck');
    },
    /** One-shot actions since the last call; reading clears them. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
