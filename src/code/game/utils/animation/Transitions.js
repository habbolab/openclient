var Transitions = class Transitions {
  static {
    __name(this, "Transitions");
  }
  static EASE_IN = "easeIn";
  static EASE_IN_BACK = "easeInBack";
  static EASE_IN_BOUNCE = "easeInBounce";
  static EASE_IN_ELASTIC = "easeInElastic";
  static EASE_IN_OUT = "easeInOut";
  static EASE_IN_OUT_BACK = "easeInOutBack";
  static EASE_IN_OUT_BOUNCE = "easeInOutBounce";
  static EASE_IN_OUT_ELASTIC = "easeInOutElastic";
  static EASE_OUT = "easeOut";
  static EASE_OUT_BACK = "easeOutBack";
  static EASE_OUT_BOUNCE = "easeOutBounce";
  static EASE_OUT_ELASTIC = "easeOutElastic";
  static EASE_OUT_IN = "easeOutIn";
  static EASE_OUT_IN_BACK = "easeOutInBack";
  static EASE_OUT_IN_BOUNCE = "easeOutInBounce";
  static EASE_OUT_IN_ELASTIC = "easeOutInElastic";
  static LINEAR = "linear";
  static _transitionsByName = null;
  constructor(...args) {}
  static getTransition(name) {
    if (Transitions._transitionsByName == null) {
      Transitions.registerDefaults();
    }
    return Transitions._transitionsByName?.get(name) ?? null;
  }
  static register(name, callback) {
    if (Transitions._transitionsByName == null) {
      Transitions.registerDefaults();
    }
    Transitions._transitionsByName?.set(name, callback);
  }
  static registerDefaults() {
    Transitions._transitionsByName = new Map();
    Transitions.register(Transitions.LINEAR, Transitions.linear);
    Transitions.register(Transitions.EASE_IN, Transitions.easeIn);
    Transitions.register(Transitions.EASE_OUT, Transitions.easeOut);
    Transitions.register(Transitions.EASE_IN_OUT, Transitions.easeInOut);
    Transitions.register(Transitions.EASE_OUT_IN, Transitions.easeOutIn);
    Transitions.register(Transitions.EASE_IN_BACK, Transitions.easeInBack);
    Transitions.register(Transitions.EASE_OUT_BACK, Transitions.easeOutBack);
    Transitions.register(Transitions.EASE_IN_OUT_BACK, Transitions.easeInOutBack);
    Transitions.register(Transitions.EASE_OUT_IN_BACK, Transitions.easeOutInBack);
    Transitions.register(Transitions.EASE_IN_ELASTIC, Transitions.easeInElastic);
    Transitions.register(Transitions.EASE_OUT_ELASTIC, Transitions.easeOutElastic);
    Transitions.register(Transitions.EASE_IN_OUT_ELASTIC, Transitions.easeInOutElastic);
    Transitions.register(Transitions.EASE_OUT_IN_ELASTIC, Transitions.easeOutInElastic);
    Transitions.register(Transitions.EASE_IN_BOUNCE, Transitions.easeInBounce);
    Transitions.register(Transitions.EASE_OUT_BOUNCE, Transitions.easeOutBounce);
    Transitions.register(Transitions.EASE_IN_OUT_BOUNCE, Transitions.easeInOutBounce);
    Transitions.register(Transitions.EASE_OUT_IN_BOUNCE, Transitions.easeOutInBounce);
  }
  static linear(ratio) {
    return ratio;
  }
  static easeIn(ratio) {
    return ratio * ratio * ratio;
  }
  static easeOut(ratio) {
    let shifted = ratio - 1;
    return shifted * shifted * shifted + 1;
  }
  static easeInOut(ratio) {
    return Transitions.easeCombined(Transitions.easeIn, Transitions.easeOut, ratio);
  }
  static easeOutIn(ratio) {
    return Transitions.easeCombined(Transitions.easeOut, Transitions.easeIn, ratio);
  }
  static easeInBack(ratio) {
    return Math.pow(ratio, 2) * ((1.70158 + 1) * ratio - 1.70158);
  }
  static easeOutBack(ratio) {
    let shifted = ratio - 1;
    let overshoot = 1.70158;
    return Math.pow(shifted, 2) * ((overshoot + 1) * shifted + overshoot) + 1;
  }
  static easeInOutBack(ratio) {
    return Transitions.easeCombined(Transitions.easeInBack, Transitions.easeOutBack, ratio);
  }
  static easeOutInBack(ratio) {
    return Transitions.easeCombined(Transitions.easeOutBack, Transitions.easeInBack, ratio);
  }
  static easeInElastic(ratio) {
    if (ratio === 0 || ratio === 1) return ratio;
    let period = 0.3;
    let shift = period / 4;
    let shifted = ratio - 1;
    return -1 * Math.pow(2, 10 * shifted) * Math.sin(((shifted - shift) * (2 * Math.PI)) / period);
  }
  static easeOutElastic(ratio) {
    if (ratio === 0 || ratio === 1) return ratio;
    let period = 0.3;
    let shift = period / 4;
    return Math.pow(2, -10 * ratio) * Math.sin(((ratio - shift) * (2 * Math.PI)) / period) + 1;
  }
  static easeInOutElastic(ratio) {
    return Transitions.easeCombined(Transitions.easeInElastic, Transitions.easeOutElastic, ratio);
  }
  static easeOutInElastic(ratio) {
    return Transitions.easeCombined(Transitions.easeOutElastic, Transitions.easeInElastic, ratio);
  }
  static easeInBounce(ratio) {
    return 1 - Transitions.easeOutBounce(1 - ratio);
  }
  static easeOutBounce(ratio) {
    let result;
    if (ratio < 1 / 2.75) {
      result = 7.5625 * Math.pow(ratio, 2);
    } else {
      if (ratio < 2 / 2.75) {
        ratio -= 1.5 / 2.75;
        result = 7.5625 * Math.pow(ratio, 2) + 0.75;
      } else {
        if (ratio < 2.5 / 2.75) {
          ratio -= 2.25 / 2.75;
          result = 7.5625 * Math.pow(ratio, 2) + 0.9375;
        } else {
          ratio -= 2.625 / 2.75;
          result = 7.5625 * Math.pow(ratio, 2) + 0.984375;
        }
      }
    }
    return result;
  }
  static easeInOutBounce(ratio) {
    return Transitions.easeCombined(Transitions.easeInBounce, Transitions.easeOutBounce, ratio);
  }
  static easeOutInBounce(ratio) {
    return Transitions.easeCombined(Transitions.easeOutBounce, Transitions.easeInBounce, ratio);
  }
  static easeCombined(easeIn, easeOut, ratio) {
    return ratio < 0.5 ? 0.5 * easeIn(ratio * 2) : 0.5 * easeOut((ratio - 0.5) * 2) + 0.5;
  }
};
