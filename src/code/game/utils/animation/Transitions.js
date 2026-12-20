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
  constructor(...e) {}
  static getTransition(e) {
    if (Transitions._transitionsByName == null) {
      Transitions.registerDefaults();
    }
    return Transitions._transitionsByName?.get(e) ?? null;
  }
  static register(e, callback) {
    if (Transitions._transitionsByName == null) {
      Transitions.registerDefaults();
    }
    Transitions._transitionsByName?.set(e, callback);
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
  static linear(e) {
    return e;
  }
  static easeIn(e) {
    return e * e * e;
  }
  static easeOut(e) {
    let t = e - 1;
    return t * t * t + 1;
  }
  static easeInOut(e) {
    return Transitions.easeCombined(Transitions.easeIn, Transitions.easeOut, e);
  }
  static easeOutIn(e) {
    return Transitions.easeCombined(Transitions.easeOut, Transitions.easeIn, e);
  }
  static easeInBack(e) {
    return Math.pow(e, 2) * ((1.70158 + 1) * e - 1.70158);
  }
  static easeOutBack(e) {
    let t = e - 1;
    let r = 1.70158;
    return Math.pow(t, 2) * ((r + 1) * t + r) + 1;
  }
  static easeInOutBack(e) {
    return Transitions.easeCombined(Transitions.easeInBack, Transitions.easeOutBack, e);
  }
  static easeOutInBack(e) {
    return Transitions.easeCombined(Transitions.easeOutBack, Transitions.easeInBack, e);
  }
  static easeInElastic(e) {
    if (e === 0 || e === 1) return e;
    let t = 0.3;
    let r = t / 4;
    let a = e - 1;
    return -1 * Math.pow(2, 10 * a) * Math.sin(((a - r) * (2 * Math.PI)) / t);
  }
  static easeOutElastic(e) {
    if (e === 0 || e === 1) return e;
    let t = 0.3;
    let r = t / 4;
    return Math.pow(2, -10 * e) * Math.sin(((e - r) * (2 * Math.PI)) / t) + 1;
  }
  static easeInOutElastic(e) {
    return Transitions.easeCombined(Transitions.easeInElastic, Transitions.easeOutElastic, e);
  }
  static easeOutInElastic(e) {
    return Transitions.easeCombined(Transitions.easeOutElastic, Transitions.easeInElastic, e);
  }
  static easeInBounce(e) {
    return 1 - Transitions.easeOutBounce(1 - e);
  }
  static easeOutBounce(e) {
    let a;
    if (e < 1 / 2.75) {
      a = 7.5625 * Math.pow(e, 2);
    } else {
      if (e < 2 / 2.75) {
        e -= 1.5 / 2.75;
        a = 7.5625 * Math.pow(e, 2) + 0.75;
      } else {
        if (e < 2.5 / 2.75) {
          e -= 2.25 / 2.75;
          a = 7.5625 * Math.pow(e, 2) + 0.9375;
        } else {
          e -= 2.625 / 2.75;
          a = 7.5625 * Math.pow(e, 2) + 0.984375;
        }
      }
    }
    return a;
  }
  static easeInOutBounce(e) {
    return Transitions.easeCombined(Transitions.easeInBounce, Transitions.easeOutBounce, e);
  }
  static easeOutInBounce(e) {
    return Transitions.easeCombined(Transitions.easeOutBounce, Transitions.easeInBounce, e);
  }
  static easeCombined(e, t, r) {
    return r < 0.5 ? 0.5 * e(r * 2) : 0.5 * t((r - 0.5) * 2) + 0.5;
  }
};
