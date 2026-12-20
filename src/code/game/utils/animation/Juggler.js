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
  removeTweens(target) {
    if (target != null)
      for (let i = this._objects.length - 1; i >= 0; i--) {
        let object = this._objects[i];
        let tween = object instanceof Tween ? object : null;
        if (tween?.target === target) {
          tween.removeEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onRemoveFromJuggler);
          this._objects[i] = null;
        }
      }
  }
  containsTweens(target) {
    if (target == null) return false;
    for (let i = this._objects.length - 1; i >= 0; i--) {
      let object = this._objects[i];
      if ((object instanceof Tween ? object : null)?.target === target) return true;
    }
    return false;
  }
  purge() {
    for (let i = this._objects.length - 1; i >= 0; i--) {
      let object = this._objects[i];
      (object instanceof EventDispatcher ? object : null)?.removeEventListener(
        Juggler.REMOVE_FROM_JUGGLER,
        this.onRemoveFromJuggler,
      );
      this._objects[i] = null;
    }
  }
  delayCall(callback, delay, ...args) {
    if (callback == null) return null;
    let delayedCall = DelayedCall.fromPool(callback, delay, args);
    delayedCall.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledDelayedCallComplete);
    this.add(delayedCall);
    return delayedCall;
  }
  repeatCall(callback, delay, repeatCount = 0, ...args) {
    if (callback == null) return null;
    let delayedCall = DelayedCall.fromPool(callback, delay, args);
    delayedCall.repeatCount = repeatCount;
    delayedCall.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledDelayedCallComplete);
    this.add(delayedCall);
    return delayedCall;
  }
  tween(target, time, properties) {
    if (target == null) throw new TypeError("target must not be null");
    let tween = Tween.fromPool(target, time);
    let tweenFields = tween;
    let targetFields = target;
    for (let key of Object.keys(properties)) {
      let value = properties[key];
      if (key in tweenFields) tweenFields[key] = value;
      else if (Tween.getPropertyName(key) in targetFields) tween.animate(key, Number(value));
      else throw new Error(`Invalid property: ${key}`);
    }
    tween.addEventListener(Juggler.REMOVE_FROM_JUGGLER, this.onPooledTweenComplete);
    this.add(tween);
    return tween;
  }
  advanceTime(deltaTime) {
    let numObjects = this._objects.length;
    let liveCount = 0;
    let index = 0;
    this.mElapsedTime += deltaTime;
    if (numObjects !== 0) {
      for (index = 0; index < numObjects; index++) {
        let object = this._objects[index];
        if (object != null) {
          if (liveCount !== index) {
            this._objects[liveCount] = object;
            this._objects[index] = null;
          }
          object.advanceTime(deltaTime);
          liveCount++;
        }
      }
      if (liveCount !== index) {
        for (numObjects = this._objects.length; index < numObjects;)
          this._objects[liveCount++] = this._objects[index++] ?? null;
        this._objects.length = liveCount;
      }
    }
  }
  get elapsedTime() {
    return this.mElapsedTime;
  }
  get objects() {
    return this._objects;
  }
  onPooledDelayedCallComplete = __name((...args) => {
    let target = args[0]?.target;
    if (target != null) {
      DelayedCall.toPool(target);
    }
  }, "onPooledDelayedCallComplete");
  onPooledTweenComplete = __name((...args) => {
    let target = args[0]?.target;
    if (target != null) {
      Tween.toPool(target);
    }
  }, "onPooledTweenComplete");
  onRemoveFromJuggler = __name((...args) => {
    let target = args[0]?.target;
    if (target == null) return;
    this.remove(target);
    let tween = target instanceof Tween ? target : null;
    if (tween?.isComplete) {
      this.add(tween.nextTween);
    }
  }, "onRemoveFromJuggler");
};
