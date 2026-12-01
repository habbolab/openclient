var PROPAGATION_LIMIT;
var tempHitLocation;
var tempLocalMapping;
var EventBoundary;
var initEventBoundary = __esm(() => {
  "use strict";

  initEventEmitter();
  initPoint();
  initWarn();
  initEventsTicker();
  initFederatedMouseEvent();
  initFederatedPointerEvent();
  initFederatedWheelEvent();
  PROPAGATION_LIMIT = 2048;
  tempHitLocation = new Point();
  tempLocalMapping = new Point();
  EventBoundary = class {
    static {
      __name(this, "EventBoundary");
    }
    constructor(e) {
      this.dispatch = new EventEmitter();
      this.moveOnAll = false;
      this.enableGlobalMoveEvents = true;
      this.mappingState = { trackingData: {} };
      this.eventPool = new Map();
      this._allInteractiveElements = [];
      this._hitElements = [];
      this._isPointerMoveEvent = false;
      this.rootTarget = e;
      this.hitPruneFn = this.hitPruneFn.bind(this);
      this.hitTestFn = this.hitTestFn.bind(this);
      this.mapPointerDown = this.mapPointerDown.bind(this);
      this.mapPointerMove = this.mapPointerMove.bind(this);
      this.mapPointerOut = this.mapPointerOut.bind(this);
      this.mapPointerOver = this.mapPointerOver.bind(this);
      this.mapPointerUp = this.mapPointerUp.bind(this);
      this.mapPointerUpOutside = this.mapPointerUpOutside.bind(this);
      this.mapWheel = this.mapWheel.bind(this);
      this.mapContextMenu = this.mapContextMenu.bind(this);
      this.mappingTable = {};
      this.addEventMapping("pointerdown", this.mapPointerDown);
      this.addEventMapping("pointermove", this.mapPointerMove);
      this.addEventMapping("pointerout", this.mapPointerOut);
      this.addEventMapping("pointerleave", this.mapPointerOut);
      this.addEventMapping("pointerover", this.mapPointerOver);
      this.addEventMapping("pointerup", this.mapPointerUp);
      this.addEventMapping("pointerupoutside", this.mapPointerUpOutside);
      this.addEventMapping("wheel", this.mapWheel);
      this.addEventMapping("contextmenu", this.mapContextMenu);
    }
    addEventMapping(e, t) {
      if (!this.mappingTable[e]) {
        this.mappingTable[e] = [];
      }
      this.mappingTable[e].push({ fn: t, priority: 0 });
      this.mappingTable[e].sort((r, a) => r.priority - a.priority);
    }
    dispatchEvent(e, t) {
      e.propagationStopped = false;
      e.propagationImmediatelyStopped = false;
      this.propagate(e, t);
      this.dispatch.emit(t || e.type, e);
    }
    mapEvent(e) {
      if (!this.rootTarget) return;
      let t = this.mappingTable[e.type];
      if (t) for (let r = 0, a = t.length; r < a; r++) t[r].fn(e);
      else warn(`[EventBoundary]: Event mapping not defined for ${e.type}`);
    }
    hitTest(e, t) {
      EventsTicker.pauseUpdate = true;
      let a = this._isPointerMoveEvent && this.enableGlobalMoveEvents ? "hitTestMoveRecursive" : "hitTestRecursive";
      let s = this[a](
        this.rootTarget,
        this.rootTarget.eventMode,
        tempHitLocation.set(e, t),
        this.hitTestFn,
        this.hitPruneFn,
      );
      return s && s[0];
    }
    propagate(e, t) {
      if (!e.target) return;
      let r = e.composedPath();
      e.eventPhase = e.CAPTURING_PHASE;
      for (let a = 0, s = r.length - 1; a < s; a++)
        if (
          ((e.currentTarget = r[a]), this.notifyTarget(e, t), e.propagationStopped || e.propagationImmediatelyStopped)
        )
          return;
      e.eventPhase = e.AT_TARGET;
      e.currentTarget = e.target;
      this.notifyTarget(e, t);
      if (!(e.propagationStopped || e.propagationImmediatelyStopped)) {
        e.eventPhase = e.BUBBLING_PHASE;
        for (let a = r.length - 2; a >= 0; a--)
          if (
            ((e.currentTarget = r[a]), this.notifyTarget(e, t), e.propagationStopped || e.propagationImmediatelyStopped)
          )
            return;
      }
    }
    all(e, t, r = this._allInteractiveElements) {
      if (r.length === 0) return;
      e.eventPhase = e.BUBBLING_PHASE;
      let a = Array.isArray(t) ? t : [t];
      for (let s = r.length - 1; s >= 0; s--)
        a.forEach((o) => {
          e.currentTarget = r[s];
          this.notifyTarget(e, o);
        });
    }
    propagationPath(e) {
      let t = [e];
      for (let r = 0; r < PROPAGATION_LIMIT && e !== this.rootTarget && e.parent; r++) {
        if (!e.parent) throw new Error("Cannot find propagation path to disconnected target");
        t.push(e.parent);
        e = e.parent;
      }
      t.reverse();
      return t;
    }
    hitTestMoveRecursive(e, t, r, a, s, o = false) {
      let d = false;
      if (this._interactivePrune(e)) return null;
      if (e.eventMode === "dynamic" || t === "dynamic") {
        EventsTicker.pauseUpdate = false;
      }
      if (e.interactiveChildren && e.children) {
        let l = e.children;
        for (let b = l.length - 1; b >= 0; b--) {
          let _ = l[b];
          let u = this.hitTestMoveRecursive(_, this._isInteractive(t) ? t : _.eventMode, r, a, s, o || s(e, r));
          if (u) {
            if (u.length > 0 && !u[u.length - 1].parent) continue;
            let p = e.isInteractive();
            if (u.length > 0 || p) {
              if (p) {
                this._allInteractiveElements.push(e);
              }
              u.push(e);
            }
            if (this._hitElements.length === 0) {
              this._hitElements = u;
            }
            d = true;
          }
        }
      }
      let c = this._isInteractive(t);
      let f = e.isInteractive();
      if (f && f) {
        this._allInteractiveElements.push(e);
      }
      return o || this._hitElements.length > 0
        ? null
        : d
          ? this._hitElements
          : c && !s(e, r) && a(e, r)
            ? f
              ? [e]
              : []
            : null;
    }
    hitTestRecursive(e, t, r, a, s) {
      if (this._interactivePrune(e) || s(e, r)) return null;
      if (e.eventMode === "dynamic" || t === "dynamic") {
        EventsTicker.pauseUpdate = false;
      }
      if (e.interactiveChildren && e.children) {
        let c = e.children;
        let f = r;
        for (let l = c.length - 1; l >= 0; l--) {
          let b = c[l];
          let _ = this.hitTestRecursive(b, this._isInteractive(t) ? t : b.eventMode, f, a, s);
          if (_) {
            if (_.length > 0 && !_[_.length - 1].parent) continue;
            let u = e.isInteractive();
            if (_.length > 0 || u) {
              _.push(e);
            }
            return _;
          }
        }
      }
      let o = this._isInteractive(t);
      let d = e.isInteractive();
      return o && a(e, r) ? (d ? [e] : []) : null;
    }
    _isInteractive(e) {
      return e === "static" || e === "dynamic";
    }
    _interactivePrune(e) {
      return (
        !e ||
        !e.visible ||
        !e.renderable ||
        !e.measurable ||
        e.eventMode === "none" ||
        (e.eventMode === "passive" && !e.interactiveChildren)
      );
    }
    hitPruneFn(e, t) {
      if (
        e.hitArea &&
        (e.worldTransform.applyInverse(t, tempLocalMapping),
        !e.hitArea.contains(tempLocalMapping.x, tempLocalMapping.y))
      )
        return true;
      if (e.effects && e.effects.length)
        for (let r = 0; r < e.effects.length; r++) {
          let a = e.effects[r];
          if (a.containsPoint && !a.containsPoint(t, this.hitTestFn)) return true;
        }
      return false;
    }
    hitTestFn(e, t) {
      return e.hitArea
        ? true
        : e?.containsPoint
          ? (e.worldTransform.applyInverse(t, tempLocalMapping), e.containsPoint(tempLocalMapping))
          : false;
    }
    notifyTarget(e, t) {
      if (!e.currentTarget.isInteractive()) return;
      t ?? (t = e.type);
      let r = `on${t}`;
      e.currentTarget[r]?.(e);
      let a = e.eventPhase === e.CAPTURING_PHASE || e.eventPhase === e.AT_TARGET ? `${t}capture` : t;
      this._notifyListeners(e, a);
      if (e.eventPhase === e.AT_TARGET) {
        this._notifyListeners(e, t);
      }
    }
    mapPointerDown(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let t = this.createPointerEvent(e);
      this.dispatchEvent(t, "pointerdown");
      if (t.pointerType === "touch") this.dispatchEvent(t, "touchstart");
      else if (t.pointerType === "mouse" || t.pointerType === "pen") {
        let a = t.button === 2;
        this.dispatchEvent(t, a ? "rightdown" : "mousedown");
      }
      let r = this.trackingData(e.pointerId);
      r.pressTargetsByButton[e.button] = t.composedPath();
      this.freeEvent(t);
    }
    mapPointerMove(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      this._allInteractiveElements.length = 0;
      this._hitElements.length = 0;
      this._isPointerMoveEvent = true;
      let t = this.createPointerEvent(e);
      this._isPointerMoveEvent = false;
      let r = t.pointerType === "mouse" || t.pointerType === "pen";
      let a = this.trackingData(e.pointerId);
      let s = this.findMountedTarget(a.overTargets);
      if (a.overTargets?.length > 0 && s !== t.target) {
        let c = e.type === "mousemove" ? "mouseout" : "pointerout";
        let f = this.createPointerEvent(e, c, s);
        this.dispatchEvent(f, "pointerout");
        if (r) {
          this.dispatchEvent(f, "mouseout");
        }
        if (!t.composedPath().includes(s)) {
          let l = this.createPointerEvent(e, "pointerleave", s);
          for (l.eventPhase = l.AT_TARGET; l.target && !t.composedPath().includes(l.target);) {
            l.currentTarget = l.target;
            this.notifyTarget(l);
            if (r) {
              this.notifyTarget(l, "mouseleave");
            }
            l.target = l.target.parent;
          }
          this.freeEvent(l);
        }
        this.freeEvent(f);
      }
      if (s !== t.target) {
        let c = e.type === "mousemove" ? "mouseover" : "pointerover";
        let f = this.clonePointerEvent(t, c);
        this.dispatchEvent(f, "pointerover");
        if (r) {
          this.dispatchEvent(f, "mouseover");
        }
        let l = s?.parent;
        for (; l && l !== this.rootTarget.parent && l !== t.target;) l = l.parent;
        if (!l || l === this.rootTarget.parent) {
          let _ = this.clonePointerEvent(t, "pointerenter");
          for (_.eventPhase = _.AT_TARGET; _.target && _.target !== s && _.target !== this.rootTarget.parent;) {
            _.currentTarget = _.target;
            this.notifyTarget(_);
            if (r) {
              this.notifyTarget(_, "mouseenter");
            }
            _.target = _.target.parent;
          }
          this.freeEvent(_);
        }
        this.freeEvent(f);
      }
      let o = [];
      let d = this.enableGlobalMoveEvents ?? true;
      if (this.moveOnAll) {
        o.push("pointermove");
      } else {
        this.dispatchEvent(t, "pointermove");
      }
      if (d) {
        o.push("globalpointermove");
      }
      if (t.pointerType === "touch") {
        if (this.moveOnAll) {
          o.splice(1, 0, "touchmove");
        } else {
          this.dispatchEvent(t, "touchmove");
        }
        if (d) {
          o.push("globaltouchmove");
        }
      }
      if (r) {
        if (this.moveOnAll) {
          o.splice(1, 0, "mousemove");
        } else {
          this.dispatchEvent(t, "mousemove");
        }
        if (d) {
          o.push("globalmousemove");
        }
        this.cursor = t.target?.cursor;
      }
      if (o.length > 0) {
        this.all(t, o);
      }
      this._allInteractiveElements.length = 0;
      this._hitElements.length = 0;
      a.overTargets = t.composedPath();
      this.freeEvent(t);
    }
    mapPointerOver(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let t = this.trackingData(e.pointerId);
      let r = this.createPointerEvent(e);
      let a = r.pointerType === "mouse" || r.pointerType === "pen";
      this.dispatchEvent(r, "pointerover");
      if (a) {
        this.dispatchEvent(r, "mouseover");
      }
      if (r.pointerType === "mouse") {
        this.cursor = r.target?.cursor;
      }
      let s = this.clonePointerEvent(r, "pointerenter");
      for (s.eventPhase = s.AT_TARGET; s.target && s.target !== this.rootTarget.parent;) {
        s.currentTarget = s.target;
        this.notifyTarget(s);
        if (a) {
          this.notifyTarget(s, "mouseenter");
        }
        s.target = s.target.parent;
      }
      t.overTargets = r.composedPath();
      this.freeEvent(r);
      this.freeEvent(s);
    }
    mapPointerOut(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let t = this.trackingData(e.pointerId);
      if (t.overTargets) {
        let r = e.pointerType === "mouse" || e.pointerType === "pen";
        let a = this.findMountedTarget(t.overTargets);
        let s = this.createPointerEvent(e, "pointerout", a);
        this.dispatchEvent(s);
        if (r) {
          this.dispatchEvent(s, "mouseout");
        }
        let o = this.createPointerEvent(e, "pointerleave", a);
        for (o.eventPhase = o.AT_TARGET; o.target && o.target !== this.rootTarget.parent;) {
          o.currentTarget = o.target;
          this.notifyTarget(o);
          if (r) {
            this.notifyTarget(o, "mouseleave");
          }
          o.target = o.target.parent;
        }
        t.overTargets = null;
        this.freeEvent(s);
        this.freeEvent(o);
      }
      this.cursor = null;
    }
    mapPointerUp(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let t = performance.now();
      let r = this.createPointerEvent(e);
      this.dispatchEvent(r, "pointerup");
      if (r.pointerType === "touch") this.dispatchEvent(r, "touchend");
      else if (r.pointerType === "mouse" || r.pointerType === "pen") {
        let d = r.button === 2;
        this.dispatchEvent(r, d ? "rightup" : "mouseup");
      }
      let a = this.trackingData(e.pointerId);
      let s = this.findMountedTarget(a.pressTargetsByButton[e.button]);
      let o = s;
      if (s && !r.composedPath().includes(s)) {
        let d = s;
        for (; d && !r.composedPath().includes(d);) {
          r.currentTarget = d;
          this.notifyTarget(r, "pointerupoutside");
          if (r.pointerType === "touch") this.notifyTarget(r, "touchendoutside");
          else if (r.pointerType === "mouse" || r.pointerType === "pen") {
            let c = r.button === 2;
            this.notifyTarget(r, c ? "rightupoutside" : "mouseupoutside");
          }
          d = d.parent;
        }
        delete a.pressTargetsByButton[e.button];
        o = d;
      }
      if (o) {
        let d = this.clonePointerEvent(r, "click");
        d.target = o;
        d.path = null;
        if (!a.clicksByButton[e.button]) {
          a.clicksByButton[e.button] = { clickCount: 0, target: d.target, timeStamp: t };
        }
        let c = a.clicksByButton[e.button];
        if (c.target === d.target && t - c.timeStamp < 200) {
          ++c.clickCount;
        } else {
          c.clickCount = 1;
        }
        c.target = d.target;
        c.timeStamp = t;
        d.detail = c.clickCount;
        if (d.pointerType === "mouse") {
          let f = d.button === 2;
          this.dispatchEvent(d, f ? "rightclick" : "click");
        } else if (d.pointerType === "touch") {
          this.dispatchEvent(d, "tap");
        }
        this.dispatchEvent(d, "pointertap");
        this.freeEvent(d);
      }
      this.freeEvent(r);
    }
    mapPointerUpOutside(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let t = this.trackingData(e.pointerId);
      let r = this.findMountedTarget(t.pressTargetsByButton[e.button]);
      let a = this.createPointerEvent(e);
      if (r) {
        let s = r;
        for (; s;) {
          a.currentTarget = s;
          this.notifyTarget(a, "pointerupoutside");
          if (a.pointerType === "touch") {
            this.notifyTarget(a, "touchendoutside");
          } else {
            if (a.pointerType === "mouse" || a.pointerType === "pen") {
              this.notifyTarget(a, a.button === 2 ? "rightupoutside" : "mouseupoutside");
            }
          }
          s = s.parent;
        }
        delete t.pressTargetsByButton[e.button];
      }
      this.freeEvent(a);
    }
    mapWheel(e) {
      if (!(e instanceof FederatedWheelEvent)) {
        warn("EventBoundary cannot map a non-wheel event as a wheel event");
        return;
      }
      let t = this.createWheelEvent(e);
      this.dispatchEvent(t);
      this.freeEvent(t);
    }
    mapContextMenu(e) {
      if (!(e instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let t = this.createPointerEvent(e);
      this.dispatchEvent(t, "contextmenu");
      this.freeEvent(t);
    }
    findMountedTarget(e) {
      if (!e) return null;
      let t = e[0];
      for (let r = 1; r < e.length && e[r].parent === t; r++) t = e[r];
      return t;
    }
    createPointerEvent(e, t, r) {
      let a = this.allocateEvent(FederatedPointerEvent);
      this.copyPointerData(e, a);
      this.copyMouseData(e, a);
      this.copyData(e, a);
      a.nativeEvent = e.nativeEvent;
      a.originalEvent = e;
      a.target = r ?? this.hitTest(a.global.x, a.global.y) ?? this._hitElements[0];
      if (typeof t == "string") {
        a.type = t;
      }
      return a;
    }
    createWheelEvent(e) {
      let t = this.allocateEvent(FederatedWheelEvent);
      this.copyWheelData(e, t);
      this.copyMouseData(e, t);
      this.copyData(e, t);
      t.nativeEvent = e.nativeEvent;
      t.originalEvent = e;
      t.target = this.hitTest(t.global.x, t.global.y);
      return t;
    }
    clonePointerEvent(e, t) {
      let r = this.allocateEvent(FederatedPointerEvent);
      r.nativeEvent = e.nativeEvent;
      r.originalEvent = e.originalEvent;
      this.copyPointerData(e, r);
      this.copyMouseData(e, r);
      this.copyData(e, r);
      r.target = e.target;
      r.path = e.composedPath().slice();
      r.type = t ?? r.type;
      return r;
    }
    copyWheelData(e, t) {
      t.deltaMode = e.deltaMode;
      t.deltaX = e.deltaX;
      t.deltaY = e.deltaY;
      t.deltaZ = e.deltaZ;
    }
    copyPointerData(e, t) {
      if (e instanceof FederatedPointerEvent && t instanceof FederatedPointerEvent) {
        t.pointerId = e.pointerId;
        t.width = e.width;
        t.height = e.height;
        t.isPrimary = e.isPrimary;
        t.pointerType = e.pointerType;
        t.pressure = e.pressure;
        t.tangentialPressure = e.tangentialPressure;
        t.tiltX = e.tiltX;
        t.tiltY = e.tiltY;
        t.twist = e.twist;
        t.persistentDeviceId = e.persistentDeviceId;
      }
    }
    copyMouseData(e, t) {
      if (e instanceof FederatedMouseEvent && t instanceof FederatedMouseEvent) {
        t.altKey = e.altKey;
        t.button = e.button;
        t.buttons = e.buttons;
        t.client.copyFrom(e.client);
        t.ctrlKey = e.ctrlKey;
        t.metaKey = e.metaKey;
        t.movement.copyFrom(e.movement);
        t.screen.copyFrom(e.screen);
        t.shiftKey = e.shiftKey;
        t.global.copyFrom(e.global);
      }
    }
    copyData(e, t) {
      t.isTrusted = e.isTrusted;
      t.srcElement = e.srcElement;
      t.timeStamp = performance.now();
      t.type = e.type;
      t.detail = e.detail;
      t.view = e.view;
      t.which = e.which;
      t.layer.copyFrom(e.layer);
      t.page.copyFrom(e.page);
    }
    trackingData(e) {
      if (!this.mappingState.trackingData[e]) {
        this.mappingState.trackingData[e] = { pressTargetsByButton: {}, clicksByButton: {}, overTarget: null };
      }
      return this.mappingState.trackingData[e];
    }
    allocateEvent(e) {
      if (!this.eventPool.has(e)) {
        this.eventPool.set(e, []);
      }
      let t = this.eventPool.get(e).pop() || new e(this);
      t.eventPhase = t.NONE;
      t.currentTarget = null;
      t.defaultPrevented = false;
      t.path = null;
      t.target = null;
      return t;
    }
    freeEvent(e) {
      if (e.manager !== this) throw new Error("It is illegal to free an event not managed by this EventBoundary!");
      let t = e.constructor;
      if (!this.eventPool.has(t)) {
        this.eventPool.set(t, []);
      }
      this.eventPool.get(t).push(e);
    }
    _notifyListeners(e, t) {
      let r = e.currentTarget._events[t];
      if (r)
        if ("fn" in r) {
          if (r.once) {
            e.currentTarget.removeListener(t, r.fn, void 0, true);
          }
          r.fn.call(r.context, e);
        } else
          for (let a = 0, s = r.length; a < s && !e.propagationImmediatelyStopped; a++) {
            if (r[a].once) {
              e.currentTarget.removeListener(t, r[a].fn, void 0, true);
            }
            r[a].fn.call(r[a].context, e);
          }
    }
  };
});
