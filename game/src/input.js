// input: keyboard and mouse. WASD/arrows move, single keys fire the world's
// actions, number keys work the cards and the refit shop, clicking sets a drive-to
// target so the game is playable with the mouse alone.

export class Input {
  constructor(canvas, view) {
    this.keys = new Set();
    this.pressed = [];
    this.clickTarget = null;
    this.view = view;
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
      if (!this.keys.has(key)) this.pressed.push(key);
      this.keys.add(key);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.clickTarget = {
        x: (e.clientX - rect.left) / rect.width * view.width,
        y: (e.clientY - rect.top) / rect.height * view.height,
      };
      this.pressed.push('click');
    });
  }

  dir() {
    const k = this.keys;
    return {
      x: (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0),
      y: (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0),
    };
  }

  /** Keys pressed since the last frame, drained. */
  takePressed() {
    const out = this.pressed;
    this.pressed = [];
    return out;
  }
}
