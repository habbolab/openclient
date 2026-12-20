var AvatarAction = class AvatarAction {
  static {
    __name(this, "AvatarAction");
  }
  static CARRY_OBJECT = "cri";
  static DANCE = "dance";
  static EFFECT = "fx";
  static EXPRESSION = "expression";
  static EXPRESSION_BLOW_A_KISS = "blow";
  static EXPRESSION_67 = "67";
  static EXPRESSION_CRY = "cry";
  static EXPRESSION_IDLE = "idle";
  static EXPRESSION_JUMP = "dance";
  static EXPRESSION_LAUGH = "laugh";
  static EXPRESSION_RESPECT = "respect";
  static EXPRESSION_RIDE_JUMP = "ridejump";
  static EXPRESSION_SNOWBOARD_OLLIE = "sbollie";
  static EXPRESSION_SNOWBORD_360 = "sb360";
  static EXPRESSION_WAVE = "wave";
  static GESTURE = "gest";
  static GESTURE_AGGRAVATED = "agr";
  static GESTURE_SAD = "sad";
  static GESTURE_SMILE = "sml";
  static GESTURE_SURPRISED = "srp";
  static GUIDE_STATUS = "guide";
  static MUTED = "muted";
  static PET_GESTURE_BLINK = "eyb";
  static PET_GESTURE_CRAZY = "crz";
  static PET_GESTURE_JOY = "joy";
  static PET_GESTURE_MISERABLE = "mis";
  static PET_GESTURE_PUZZLED = "puz";
  static PET_GESTURE_TONGUE = "tng";
  static PLAYING_GAME = "playing_game";
  static POSTURE = "posture";
  static POSTURE_FLOAT = "float";
  static POSTURE_LAY = "lay";
  static POSTURE_SIT = "sit";
  static POSTURE_SNOWWAR_DIE_BACK = "swdieback";
  static POSTURE_SNOWWAR_DIE_FRONT = "swdiefront";
  static SNOWWAR_DIE_HOLD_PARAMETER = "hold";
  static POSTURE_SNOWWAR_PICK = "swpick";
  static POSTURE_SNOWWAR_RUN = "swrun";
  static POSTURE_SNOWWAR_THROW = "swthrow";
  static POSTURE_STAND = "std";
  static POSTURE_SWIM = "swim";
  static POSTURE_WALK = "mv";
  static SIGN = "sign";
  static SLEEP = "Sleep";
  static TALK = "talk";
  static TYPING = "typing";
  static USE_OBJECT = "usei";
  static VOTE = "vote";
  static getExpressionTime(expressionId) {
    switch (expressionId) {
      case 1:
        return 5e3;
      case 2:
        return 1400;
      case 67:
        return 990;
      case 3:
        return 2e3;
      case 4:
        return 2e3;
      case 5:
        return 0;
      case 6:
        return 700;
      case 7:
        return 2e3;
      case 8:
        return 1500;
      case 9:
        return 1500;
      case 10:
        return 1500;
      default:
        return 0;
    }
  }
  static getExpressionId(expression) {
    return expression === AvatarAction.EXPRESSION_67 ? 67 : AvatarAction.getExpressionMap().indexOf(expression);
  }
  static getExpression(expressionId) {
    return expressionId === 67 ? AvatarAction.EXPRESSION_67 : (AvatarAction.getExpressionMap()[expressionId] ?? "");
  }
  static getGestureId(gesture) {
    return AvatarAction.getGestureMap().indexOf(gesture);
  }
  static getGesture(gestureId) {
    return AvatarAction.getGestureMap()[gestureId] ?? "";
  }
  static getGestureMap() {
    return [
      "",
      AvatarAction.GESTURE_SMILE,
      AvatarAction.GESTURE_AGGRAVATED,
      AvatarAction.GESTURE_SURPRISED,
      AvatarAction.GESTURE_SAD,
      AvatarAction.PET_GESTURE_JOY,
      AvatarAction.PET_GESTURE_CRAZY,
      AvatarAction.PET_GESTURE_TONGUE,
      AvatarAction.PET_GESTURE_BLINK,
      AvatarAction.PET_GESTURE_MISERABLE,
      AvatarAction.PET_GESTURE_PUZZLED,
    ];
  }
  static getExpressionMap() {
    return [
      "",
      AvatarAction.EXPRESSION_WAVE,
      AvatarAction.EXPRESSION_BLOW_A_KISS,
      AvatarAction.EXPRESSION_LAUGH,
      AvatarAction.EXPRESSION_CRY,
      AvatarAction.EXPRESSION_IDLE,
      AvatarAction.EXPRESSION_JUMP,
      AvatarAction.EXPRESSION_RESPECT,
      AvatarAction.EXPRESSION_SNOWBOARD_OLLIE,
      AvatarAction.EXPRESSION_SNOWBORD_360,
      AvatarAction.EXPRESSION_RIDE_JUMP,
    ];
  }
};
