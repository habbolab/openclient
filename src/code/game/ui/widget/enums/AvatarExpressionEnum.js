var AvatarExpressionEnum = class AvatarExpressionEnum {
  constructor(ordinal) {
    this._ordinal = ordinal;
  }
  static {
    __name(this, "AvatarExpressionEnum");
  }
  static NONE = new AvatarExpressionEnum(0);
  static WAVE = new AvatarExpressionEnum(1);
  static BLOW = new AvatarExpressionEnum(2);
  static EXPRESSION_67 = new AvatarExpressionEnum(67);
  static LAUGH = new AvatarExpressionEnum(3);
  static CRY = new AvatarExpressionEnum(4);
  static IDLE = new AvatarExpressionEnum(5);
  static JUMP = new AvatarExpressionEnum(6);
  static RESPECT = new AvatarExpressionEnum(7);
  get ordinal() {
    return this._ordinal;
  }
  equals(avatarExpressionEnum) {
    return avatarExpressionEnum != null && avatarExpressionEnum._ordinal === this._ordinal;
  }
};
