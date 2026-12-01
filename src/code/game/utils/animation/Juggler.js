var Juggler = class Juggler {
  static {
    __name(this, "Juggler");
  }
  static REMOVE_FROM_JUGGLER = "REMOVE_FROM_JUGGLER";
  _objects = [];
  mElapsedTime = 0;
  add(e) {
    if (!(e == null || this._objects.includes(e))) {
      this._objects[this._objects.length] = e;
      if (e instanceof EventDispatcher) {
        e.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
      }
    }
  }
  contains(e) {
    return this._objects.indexOf(e) !== -1;
  }
  remove(e) {
    if (e == null) return;
    if (e instanceof EventDispatcher) {
      e.removeEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
    }
    let t = this._objects.indexOf(e);
    if (t !== -1) {
      this._objects[t] = null;
    }
  }
  removeTweens(e) {
    if (e != null)
      for (let t = this._objects.length - 1; t >= 0; t--) {
        let r = this._objects[t];
        let a = r instanceof Tween ? r : null;
        if (a?.target === e) {
          a.removeEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
          this._objects[t] = null;
        }
      }
  }
  containsTweens(e) {
    if (e == null) return false;
    for (let t = this._objects.length - 1; t >= 0; t--) {
      let r = this._objects[t];
      if ((r instanceof Tween ? r : null)?.target === e) return true;
    }
    return false;
  }
  purge() {
    for (let e = this._objects.length - 1; e >= 0; e--) {
      let t = this._objects[e];
      (t instanceof EventDispatcher ? t : null)?.removeEventListener(
        Juggler.REMOVE_FROM_JUGGLER,
        this.onRemoveFromJuggler,
      );
      this._objects[e] = null;
    }
  }
  delayCall(e, t, ...r) {
    if (e == null) return null;
    let a = DelayedCall.fromPool(e, t, r);
    a.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledDelayedCallComplete);
    this.add(a);
    return a;
  }
  repeatCall(e, t, r = 0, ...a) {
    if (e == null) return null;
    let s = DelayedCall.fromPool(e, t, a);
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
    let r = e[0]?.target;
    if (r != null) {
      DelayedCall.toPool(r);
    }
  }, "onPooledDelayedCallComplete");
  onPooledTweenComplete = __name((...e) => {
    let r = e[0]?.target;
    if (r != null) {
      Tween.toPool(r);
    }
  }, "onPooledTweenComplete");
  onRemoveFromJuggler = __name((...e) => {
    let r = e[0]?.target;
    if (r == null) return;
    this.remove(r);
    let a = r instanceof Tween ? r : null;
    if (a?.isComplete) {
      this.add(a.nextTween);
    }
  }, "onRemoveFromJuggler");
};
