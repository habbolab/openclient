var TweenUtils = class TweenUtils {
  static {
    __name(this, "TweenUtils");
  }
  static FAST_ALPHA_TWEEN_TIME = 0.2;
  static REALLY_SLOW_ALPHA_TWEEN_TIME = 1.2;
  static SLOW_ALPHA_TWEEN_TIME_DOUBLE = 0.8;
  static STANDARD_ALPHA_TWEEN_TIME = 0.4;
  static STANDARD_ANCHOR_TWEEN_TIME = 0.4;
  static _juggler = new Juggler();
  static alphaTweenVisible(e, t, r, a = "linear") {
    e.alpha = 0;
    let s = new Tween(e, r, a);
    s.animate("alpha", 1);
    s.delay = t;
    TweenUtils._juggler.add(s);
    return s;
  }
  static alphaTweenInvisible(e, t, r, a = "linear") {
    e.alpha = 1;
    let s = new Tween(e, r, a);
    s.animate("alpha", 0);
    s.delay = t;
    TweenUtils._juggler.add(s);
    return s;
  }
  static alphaTweenBlink(e, t, r) {
    e.alpha = 0;
    let a = new Tween(e, r, Transitions.EASE_OUT_BACK);
    a.animate("alpha", 0.4);
    a.delay = t;
    TweenUtils._juggler.add(a);
    return a;
  }
};
