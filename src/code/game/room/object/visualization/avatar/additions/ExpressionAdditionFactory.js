var ExpressionAdditionFactory = class ExpressionAdditionFactory {
  static {
    __name(this, "ExpressionAdditionFactory");
  }
  static WAVE = 1;
  static BLOW = 2;
  static LAUGH = 3;
  static CRY = 4;
  static IDLE = 5;
  static make(id, type, avatar) {
    switch (type) {
      case ExpressionAdditionFactory.BLOW:
        return new FloatingHeart(id, type, avatar);
      default:
        return new ExpressionAddition(id, type, avatar);
    }
  }
};
