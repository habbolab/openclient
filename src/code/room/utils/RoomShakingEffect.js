var RoomShakingEffect = class RoomShakingEffect {
  static {
    __name(this, "RoomShakingEffect");
  }
  static STATE_NOT_INITIALIZED = 0;
  static STATE_OVER = 3;
  static STATE_RUNNING = 2;
  static STATE_START_DELAY = 1;
  static _state = RoomShakingEffect.STATE_NOT_INITIALIZED;
  static _visualizationOn = false;
  static _initializationTimeMs = 0;
  static _startDelayMs = 20 * 1e3;
  static _effectDuration = 5e3;
  static _visualizationTimeout = null;
  static init(startDelayMs, effectDuration) {
    RoomShakingEffect._startDelayMs = startDelayMs;
    RoomShakingEffect._effectDuration = effectDuration;
    RoomShakingEffect._initializationTimeMs = Date.now();
    RoomShakingEffect._state = RoomShakingEffect.STATE_START_DELAY;
  }
  static turnVisualizationOn() {
    if (
      RoomShakingEffect._state === RoomShakingEffect.STATE_NOT_INITIALIZED ||
      RoomShakingEffect._state === RoomShakingEffect.STATE_OVER
    )
      return;
    if (RoomShakingEffect._visualizationTimeout == null) {
      RoomShakingEffect._visualizationTimeout = setTimeout(() => {
        RoomShakingEffect.turnVisualizationOff();
      }, RoomShakingEffect._effectDuration);
    }
    let elapsedMs = Date.now() - RoomShakingEffect._initializationTimeMs;
    if (elapsedMs > RoomShakingEffect._startDelayMs + RoomShakingEffect._effectDuration) {
      RoomShakingEffect._state = RoomShakingEffect.STATE_OVER;
      return;
    }
    RoomShakingEffect._visualizationOn = true;
    if (elapsedMs < RoomShakingEffect._startDelayMs) {
      RoomShakingEffect._state = RoomShakingEffect.STATE_START_DELAY;
      return;
    }
    RoomShakingEffect._state = RoomShakingEffect.STATE_RUNNING;
  }
  static turnVisualizationOff() {
    RoomShakingEffect._visualizationOn = false;
    if (RoomShakingEffect._visualizationTimeout != null) {
      clearTimeout(RoomShakingEffect._visualizationTimeout);
      RoomShakingEffect._visualizationTimeout = null;
    }
  }
  static isVisualizationOn() {
    return RoomShakingEffect._visualizationOn && RoomShakingEffect.isRunning();
  }
  static isRunning() {
    return (
      RoomShakingEffect._state === RoomShakingEffect.STATE_START_DELAY ||
      RoomShakingEffect._state === RoomShakingEffect.STATE_RUNNING
    );
  }
};
