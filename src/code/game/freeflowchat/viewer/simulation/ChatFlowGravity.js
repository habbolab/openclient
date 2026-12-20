var ChatFlowGravity = class ChatFlowGravity {
  static {
    __name(this, "ChatFlowGravity");
  }
  static INPUT_GRAVITY_COEFFICIENT = 60;
  static INPUT_GRAVITY_USERPOS_MARGIN = 15;
  static INPUT_GRAVITY_MAX_IMPULSE = 40;
  static MAX_ATTRACTION_DISTANCE = 380;
  static DEFAULT_ATTRACTION_STRENGTH = 1;
  getAttraction(entity, target, strength = ChatFlowGravity.DEFAULT_ATTRACTION_STRENGTH, maxImpulse = 100) {
    let distance = Math.abs(target.centerX - entity.centerX);
    return distance > ChatFlowGravity.MAX_ATTRACTION_DISTANCE || distance < 1
      ? 0
      : (entity.centerX <= target.centerX ? 1 : -1) * Math.min(Math.min(distance, strength / distance), maxImpulse);
  }
};
