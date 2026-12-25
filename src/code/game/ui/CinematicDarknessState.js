var CinematicDarknessState = class CinematicDarknessState {
  static {
    __name(this, "CinematicDarknessState");
  }
  static DARKNESS_ACTION_ENABLE = 0;
  static DARKNESS_SHAPE_CIRCLE = 0;
  static DARKNESS_SHAPE_ELLIPSE_AREA = 1;
  static DARKNESS_SHAPE_TARGET_OBJECT = 2;
  static DARKNESS_SHAPE_TARGET_ELLIPSE = 3;
  static DARKNESS_EDGE_HARD = 0;
  static DARKNESS_EDGE_SOFT = 1;
  static DARKNESS_TRANSITION_SLOW = 1;
  opacity = 0;
  shape = CinematicDarknessState.DARKNESS_SHAPE_CIRCLE;
  radius = 0;
  verticalScale = 0;
  innerRatio = 0;
  targetId = -1;
  targetCategory = 0;
  centerOffsetX = 0;
  centerOffsetY = 0;
  transition;
  get followsTarget() {
    return (
      this.shape === CinematicDarknessState.DARKNESS_SHAPE_TARGET_OBJECT ||
      this.shape === CinematicDarknessState.DARKNESS_SHAPE_TARGET_ELLIPSE
    );
  }
  getLightLevel(distance) {
    let inner = Math.round(this.innerRatio);
    if (inner >= 254) return distance < 1 ? 1 : 0;
    let ratio = Math.max(0, Math.min(1, (distance * 255 - inner) / (255 - inner)));
    return 1 - CinematicDarknessState.smootherStep(ratio);
  }
  static smootherStep(value) {
    return value * value * value * (value * (value * 6 - 15) + 10);
  }
};
