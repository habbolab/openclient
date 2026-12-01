var BackgroundObjectType = class {
  static {
    __name(this, "BackgroundObjectType");
  }
  static LINEAR = "line";
  static SPIRAL = "spiral";
  static STATIC_ANIMATED = "animated";
  static RANDOM_WALK = "randomwalk";
  static CLASS_LINEAR = LinearMovingBackgroundObject;
  static CLASS_SPIRAL = SpiralMovingBackgroundObject;
  static CLASS_STATIC_ANIMATED = StaticAnimatedBackgroundObject;
  static CLASS_RANDOM_WALK = RandomWalkMovingBackgroundObject;
};
