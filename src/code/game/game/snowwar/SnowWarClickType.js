var SnowWarClickType = class SnowWarClickType {
  static {
    __name(this, "SnowWarClickType");
  }
  static MOVE_TO_TILE = 0;
  static THROW_FAST_BALL = 1;
  static THROW_LONG_LOB_BALL = 2;
  static THROW_SHORT_LOB_BALL = 3;
  static THROW_DEFAULT = 4;
  static getClickTypeOnTile(e, t) {
    return e
      ? t
        ? SnowWarClickType.THROW_SHORT_LOB_BALL
        : SnowWarClickType.THROW_LONG_LOB_BALL
      : t
        ? SnowWarClickType.THROW_FAST_BALL
        : SnowWarClickType.MOVE_TO_TILE;
  }
  static getClickTypeOnOpponent(e, t) {
    return e
      ? t
        ? SnowWarClickType.THROW_SHORT_LOB_BALL
        : SnowWarClickType.THROW_LONG_LOB_BALL
      : t
        ? SnowWarClickType.THROW_FAST_BALL
        : SnowWarClickType.THROW_DEFAULT;
  }
};
