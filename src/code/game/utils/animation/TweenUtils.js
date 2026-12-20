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
  static alphaTweenVisible(displayObject, t, r, a = "linear") {
    displayObject.alpha = 0;
    let tween = new Tween(displayObject, r, a);
    tween.animate("alpha", 1);
    tween.delay = t;
    TweenUtils._juggler.add(tween);
    return tween;
  }
  static alphaTweenInvisible(displayObject, t, r, a = "linear") {
    displayObject.alpha = 1;
    let tween = new Tween(displayObject, r, a);
    tween.animate("alpha", 0);
    tween.delay = t;
    TweenUtils._juggler.add(tween);
    return tween;
  }
  static alphaTweenBlink(displayObject, t, r) {
    displayObject.alpha = 0;
    let tween = new Tween(displayObject, r, Transitions.EASE_OUT_BACK);
    tween.animate("alpha", 0.4);
    tween.delay = t;
    TweenUtils._juggler.add(tween);
    return tween;
  }
};
