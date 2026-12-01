var ChatFlowGravity = class ChatFlowGravity {
  static {
    __name(this, "ChatFlowGravity");
  }
  static INPUT_GRAVITY_COEFFICIENT = 60;
  static INPUT_GRAVITY_USERPOS_MARGIN = 15;
  static INPUT_GRAVITY_MAX_IMPULSE = 40;
  static MAX_ATTRACTION_DISTANCE = 380;
  static DEFAULT_ATTRACTION_STRENGTH = 1;
  getAttraction(e, t, r = ChatFlowGravity.DEFAULT_ATTRACTION_STRENGTH, a = 100) {
    let s = Math.abs(t.centerX - e.centerX);
    return s > ChatFlowGravity.MAX_ATTRACTION_DISTANCE || s < 1
      ? 0
      : (e.centerX <= t.centerX ? 1 : -1) * Math.min(Math.min(s, r / s), a);
  }
};
