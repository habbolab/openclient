var AvatarDirectionAngle = class {
  static {
    __name(this, "AvatarDirectionAngle");
  }
  static DIRECTION_TO_ANGLE = [45, 90, 135, 180, 225, 270, 315, 0];
  static DIRECTION_IS_FLIPPED = [false, false, false, false, true, true, true, false];
  static MAX_DIRECTION = 7;
  static MIN_DIRECTION = 0;
};
