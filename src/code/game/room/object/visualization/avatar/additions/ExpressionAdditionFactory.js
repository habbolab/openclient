var ExpressionAdditionFactory = class ExpressionAdditionFactory {
  static {
    __name(this, "ExpressionAdditionFactory");
  }
  static WAVE = 1;
  static BLOW = 2;
  static LAUGH = 3;
  static CRY = 4;
  static IDLE = 5;
  static make(e, t, r) {
    switch (t) {
      case ExpressionAdditionFactory.BLOW:
        return new FloatingHeart(e, t, r);
      default:
        return new ExpressionAddition(e, t, r);
    }
  }
};
