var CalendarItemWiggle = class CalendarItemWiggle {
  constructor(window) {
    this._window = window;
    if (this._window != null) {
      this._originalY = this._window.y;
      this._window.y -= CalendarItemWiggle.JUMP_HEIGHT;
      this._timer = new Timer(CalendarItemWiggle.TIMER_INTERVAL);
      this._timer.addEventListener(TimerEvent.TIMER, this.onTimerEvent);
      this._timer.start();
    }
  }
  static {
    __name(this, "CalendarItemWiggle");
  }
  static TIMER_INTERVAL = 80;
  static JUMP_HEIGHT = 10;
  static WIGGLE_AMPLITUDE = 40;
  static WIGGLE_COUNT = 7;
  _timer = null;
  _direction = 1;
  _counter = 0;
  _originalY = 0;
  onTimerEvent = __name((e) => {
    if (this._window == null) {
      this.dispose();
      return;
    }
    let t =
      CalendarItemWiggle.JUMP_HEIGHT *
      ((CalendarItemWiggle.WIGGLE_COUNT - this._counter) / CalendarItemWiggle.WIGGLE_COUNT);
    let r = Math.abs(this._window.y - this._originalY) / t;
    let a = Math.max(2, Math.sin(r) * CalendarItemWiggle.WIGGLE_AMPLITUDE) * this._direction;
    this._window.y += a;
    if (this._direction > 0) {
      if (this._window.y > this._originalY) {
        this._direction *= -1;
        this._window.y = this._originalY;
        this._counter += 1;
      }
    } else {
      if (this._window.y <= this._originalY - t) {
        this._direction *= -1;
        this._window.y = this._originalY - t;
        this._counter += 1;
      }
    }
    if (this._counter >= CalendarItemWiggle.WIGGLE_COUNT) {
      this.dispose();
    }
  }, "onTimerEvent");
  dispose() {
    if (this._window != null) {
      this._window.y = this._originalY;
      this._window = null;
    }
    if (this._timer != null) {
      this._timer.removeEventListener?.(TimerEvent.TIMER, this.onTimerEvent);
      this._timer.reset();
      this._timer = null;
    }
  }
};
