var RoomEnterEffect = class RoomEnterEffect {
  static {
    __name(this, "RoomEnterEffect");
  }
  static STATE_NOT_INITIALIZED = 0;
  static STATE_OVER = 3;
  static STATE_RUNNING = 2;
  static STATE_START_DELAY = 1;
  static _state = RoomEnterEffect.STATE_NOT_INITIALIZED;
  static _visualizationOn = false;
  static _currentDelta = 0;
  static _initializationTimeMs = 0;
  static _startDelayMs = 20 * 1e3;
  static _effectDuration = 2e3;
  static init(startDelayMs, effectDuration) {
    RoomEnterEffect._currentDelta = 0;
    RoomEnterEffect._startDelayMs = startDelayMs;
    RoomEnterEffect._effectDuration = effectDuration;
    RoomEnterEffect._initializationTimeMs = Date.now();
    RoomEnterEffect._state = RoomEnterEffect.STATE_START_DELAY;
  }
  static turnVisualizationOn() {
    if (
      RoomEnterEffect._state === RoomEnterEffect.STATE_NOT_INITIALIZED ||
      RoomEnterEffect._state === RoomEnterEffect.STATE_OVER
    )
      return;
    let elapsedMs = Date.now() - RoomEnterEffect._initializationTimeMs;
    if (elapsedMs > RoomEnterEffect._startDelayMs + RoomEnterEffect._effectDuration) {
      RoomEnterEffect._state = RoomEnterEffect.STATE_OVER;
      return;
    }
    RoomEnterEffect._visualizationOn = true;
    if (elapsedMs < RoomEnterEffect._startDelayMs) {
      RoomEnterEffect._state = RoomEnterEffect.STATE_START_DELAY;
      return;
    }
    RoomEnterEffect._state = RoomEnterEffect.STATE_RUNNING;
    RoomEnterEffect._currentDelta = (elapsedMs - RoomEnterEffect._startDelayMs) / RoomEnterEffect._effectDuration;
  }
  static turnVisualizationOff() {
    RoomEnterEffect._visualizationOn = false;
  }
  static isVisualizationOn() {
    return RoomEnterEffect._visualizationOn && RoomEnterEffect.isRunning();
  }
  static isRunning() {
    return (
      RoomEnterEffect._state === RoomEnterEffect.STATE_START_DELAY ||
      RoomEnterEffect._state === RoomEnterEffect.STATE_RUNNING
    );
  }
  static getDelta(min = 0, max = 1) {
    return Math.min(Math.max(RoomEnterEffect._currentDelta, min), max);
  }
  static get totalRunningTime() {
    return RoomEnterEffect._startDelayMs + RoomEnterEffect._effectDuration;
  }
};
