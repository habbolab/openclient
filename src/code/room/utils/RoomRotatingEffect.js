var RoomRotatingEffect = class RoomRotatingEffect {
  static {
    __name(this, "RoomRotatingEffect");
  }
  static STATE_NOT_INITIALIZED = 0;
  static STATE_OVER = 3;
  static STATE_RUNNING = 2;
  static STATE_START_DELAY = 1;
  static _state = RoomRotatingEffect.STATE_NOT_INITIALIZED;
  static _visualizationOn = false;
  static _initializationTimeMs = 0;
  static _startDelayMs = 20 * 1e3;
  static _effectDuration = 5e3;
  static _visualizationTimeout = null;
  static init(startDelayMs, effectDuration) {
    RoomRotatingEffect._startDelayMs = startDelayMs;
    RoomRotatingEffect._effectDuration = effectDuration;
    RoomRotatingEffect._initializationTimeMs = Date.now();
    RoomRotatingEffect._state = RoomRotatingEffect.STATE_START_DELAY;
  }
  static turnVisualizationOn() {
    if (
      RoomRotatingEffect._state === RoomRotatingEffect.STATE_NOT_INITIALIZED ||
      RoomRotatingEffect._state === RoomRotatingEffect.STATE_OVER
    )
      return;
    if (RoomRotatingEffect._visualizationTimeout == null) {
      RoomRotatingEffect._visualizationTimeout = setTimeout(() => {
        RoomRotatingEffect.turnVisualizationOff();
      }, RoomRotatingEffect._effectDuration);
    }
    let elapsedMs = Date.now() - RoomRotatingEffect._initializationTimeMs;
    if (elapsedMs > RoomRotatingEffect._startDelayMs + RoomRotatingEffect._effectDuration) {
      RoomRotatingEffect._state = RoomRotatingEffect.STATE_OVER;
      return;
    }
    RoomRotatingEffect._visualizationOn = true;
    if (elapsedMs < RoomRotatingEffect._startDelayMs) {
      RoomRotatingEffect._state = RoomRotatingEffect.STATE_START_DELAY;
      return;
    }
    RoomRotatingEffect._state = RoomRotatingEffect.STATE_RUNNING;
  }
  static turnVisualizationOff() {
    RoomRotatingEffect._visualizationOn = false;
    if (RoomRotatingEffect._visualizationTimeout != null) {
      clearTimeout(RoomRotatingEffect._visualizationTimeout);
      RoomRotatingEffect._visualizationTimeout = null;
    }
  }
  static isVisualizationOn() {
    return RoomRotatingEffect._visualizationOn && RoomRotatingEffect.isRunning();
  }
  static isRunning() {
    return (
      RoomRotatingEffect._state === RoomRotatingEffect.STATE_START_DELAY ||
      RoomRotatingEffect._state === RoomRotatingEffect.STATE_RUNNING
    );
  }
};
