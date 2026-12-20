var Juggler = class Juggler {
  static {
    __name(this, "Juggler");
  }
  static REMOVE_FROM_JUGGLER = "REMOVE_FROM_JUGGLER";
  _objects = [];
  mElapsedTime = 0;
  add(delayedCall) {
    if (!(delayedCall == null || this._objects.includes(delayedCall))) {
      this._objects[this._objects.length] = delayedCall;
      if (delayedCall instanceof EventDispatcher) {
        delayedCall.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
      }
    }
  }
  contains(delayedCall) {
    return this._objects.indexOf(delayedCall) !== -1;
  }
  remove(delayedCall) {
    if (delayedCall == null) return;
    if (delayedCall instanceof EventDispatcher) {
      delayedCall.removeEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
    }
    let index = this._objects.indexOf(delayedCall);
    if (index !== -1) {
      this._objects[index] = null;
    }
  }
  removeTweens(e) {
    if (e != null)
      for (let i = this._objects.length - 1; i >= 0; i--) {
        let r = this._objects[i];
        let a = r instanceof Tween ? r : null;
        if (a?.target === e) {
          a.removeEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
          this._objects[i] = null;
        }
      }
  }
  containsTweens(e) {
    if (e == null) return false;
    for (let i = this._objects.length - 1; i >= 0; i--) {
      let r = this._objects[i];
      if ((r instanceof Tween ? r : null)?.target === e) return true;
    }
    return false;
  }
  purge() {
    for (let i = this._objects.length - 1; i >= 0; i--) {
      let t = this._objects[i];
      (t instanceof EventDispatcher ? t : null)?.removeEventListener(
        Juggler.REMOVE_FROM_JUGGLER,
        this.onRemoveFromJuggler,
      );
      this._objects[i] = null;
    }
  }
  delayCall(callback, t, ...r) {
    if (callback == null) return null;
    let a = DelayedCall.fromPool(callback, t, r);
    a.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledDelayedCallComplete);
    this.add(a);
    return a;
  }
  repeatCall(callback, t, r = 0, ...a) {
    if (callback == null) return null;
    let s = DelayedCall.fromPool(callback, t, a);
    s.repeatCount = r;
    s.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledDelayedCallComplete);
    this.add(s);
    return s;
  }
  tween(e, t, r) {
    if (e == null) throw new TypeError("target must not be null");
    let a = Tween.fromPool(e, t);
    let s = a;
    let o = e;
    for (let d of Object.keys(r)) {
      let c = r[d];
      if (d in s) s[d] = c;
      else if (Tween.getPropertyName(d) in o) a.animate(d, Number(c));
      else throw new Error(`Invalid property: ${d}`);
    }
    a.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledTweenComplete);
    this.add(a);
    return a;
  }
  advanceTime(e) {
    let t = this._objects.length;
    let r = 0;
    let a = 0;
    this.mElapsedTime += e;
    if (t !== 0) {
      for (a = 0; a < t; a++) {
        let s = this._objects[a];
        if (s != null) {
          if (r !== a) {
            this._objects[r] = s;
            this._objects[a] = null;
          }
          s.advanceTime(e);
          r++;
        }
      }
      if (r !== a) {
        for (t = this._objects.length; a < t;) this._objects[r++] = this._objects[a++] ?? null;
        this._objects.length = r;
      }
    }
  }
  get elapsedTime() {
    return this.mElapsedTime;
  }
  get objects() {
    return this._objects;
  }
  onPooledDelayedCallComplete = __name((...e) => {
    let target = e[0]?.target;
    if (target != null) {
      DelayedCall.toPool(target);
    }
  }, "onPooledDelayedCallComplete");
  onPooledTweenComplete = __name((...e) => {
    let target = e[0]?.target;
    if (target != null) {
      Tween.toPool(target);
    }
  }, "onPooledTweenComplete");
  onRemoveFromJuggler = __name((...e) => {
    let target = e[0]?.target;
    if (target == null) return;
    this.remove(target);
    let a = target instanceof Tween ? target : null;
    if (a?.isComplete) {
      this.add(a.nextTween);
    }
  }, "onRemoveFromJuggler");
};
