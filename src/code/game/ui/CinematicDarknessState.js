var CinematicDarknessState = class CinematicDarknessState {
  static {
    __name(this, "CinematicDarknessState");
  }
  static _rf4f87f75da2c37 = 0;
  static _r9bdb8e92fdb35b = 0;
  static _r841c54f18e4ced = 1;
  static _r97e93b5c1e0626 = 2;
  static _ra97366b79d9f7c = 3;
  static _r6b53457dc05710 = 0;
  static _rafb1efb8276ad9 = 1;
  static _r21bfad0274c8cc = 1;
  opacity = 0;
  shape = CinematicDarknessState._r9bdb8e92fdb35b;
  radius = 0;
  verticalScale = 0;
  innerRatio = 0;
  targetId = -1;
  targetCategory = 0;
  centerOffsetX = 0;
  centerOffsetY = 0;
  transition;
  get _r6f5e4627092fc3() {
    return (
      this.shape === CinematicDarknessState._r97e93b5c1e0626 || this.shape === CinematicDarknessState._ra97366b79d9f7c
    );
  }
  _rdec3ecf2f01292(distance) {
    let inner = Math.round(this.innerRatio);
    if (inner >= 254) return distance < 1 ? 1 : 0;
    let ratio = Math.max(0, Math.min(1, (distance * 255 - inner) / (255 - inner)));
    return 1 - CinematicDarknessState._r3f6c8725fff95f(ratio);
  }
  static _r3f6c8725fff95f(value) {
    return value * value * value * (value * (value * 6 - 15) + 10);
  }
};
