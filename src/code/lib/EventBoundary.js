var PROPAGATION_LIMIT;
var tempHitLocation;
var tempLocalMapping;
var eventHandlerNameCache;
var captureTypeNameCache;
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
  eventHandlerNameCache = Object.create(null);
  captureTypeNameCache = Object.create(null);
  EventBoundary = class {
    static {
      __name(this, "EventBoundary");
    }
    constructor(rootTarget) {
      this.dispatch = new EventEmitter();
      this.moveOnAll = false;
      this.enableGlobalMoveEvents = true;
      this.mappingState = { trackingData: {} };
      this.eventPool = new Map();
      this._allInteractiveElements = [];
      this._hitElements = [];
      this._isPointerMoveEvent = false;
      this.rootTarget = rootTarget;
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
    addEventMapping(eventType, handler) {
      if (!this.mappingTable[eventType]) {
        this.mappingTable[eventType] = [];
      }
      this.mappingTable[eventType].push({ fn: handler, priority: 0 });
      this.mappingTable[eventType].sort((mappingA, mappingB) => mappingA.priority - mappingB.priority);
    }
    dispatchEvent(event, type) {
      event.propagationStopped = false;
      event.propagationImmediatelyStopped = false;
      this.propagate(event, type);
      this.dispatch.emit(type || event.type, event);
    }
    mapEvent(event) {
      if (!this.rootTarget) return;
      let mappings = this.mappingTable[event.type];
      if (mappings) for (let i = 0, length = mappings.length; i < length; i++) mappings[i].fn(event);
      else warn(`[EventBoundary]: Event mapping not defined for ${event.type}`);
    }
    hitTest(x, y) {
      EventsTicker.pauseUpdate = true;
      let hitMethod =
        this._isPointerMoveEvent && this.enableGlobalMoveEvents ? "hitTestMoveRecursive" : "hitTestRecursive";
      let hitResult = this[hitMethod](
        this.rootTarget,
        this.rootTarget.eventMode,
        tempHitLocation.set(x, y),
        this.hitTestFn,
        this.hitPruneFn,
      );
      return hitResult && hitResult[0];
    }
    propagate(event, type) {
      if (!event.target) return;
      let path = event.composedPath();
      event.eventPhase = event.CAPTURING_PHASE;
      for (let i = 0, captureEnd = path.length - 1; i < captureEnd; i++)
        if (
          ((event.currentTarget = path[i]),
          this.notifyTarget(event, type, false),
          event.propagationStopped || event.propagationImmediatelyStopped)
        )
          return;
      event.eventPhase = event.AT_TARGET;
      event.currentTarget = event.target;
      this.notifyTarget(event, type);
      if (!(event.propagationStopped || event.propagationImmediatelyStopped)) {
        event.eventPhase = event.BUBBLING_PHASE;
        for (let i = path.length - 2; i >= 0; i--)
          if (
            ((event.currentTarget = path[i]),
            this.notifyTarget(event, type),
            event.propagationStopped || event.propagationImmediatelyStopped)
          )
            return;
      }
    }
    all(event, types, interactiveElements = this._allInteractiveElements) {
      if (interactiveElements.length === 0) return;
      event.eventPhase = event.BUBBLING_PHASE;
      let typeList = Array.isArray(types) ? types : [types];
      for (let i = interactiveElements.length - 1; i >= 0; i--)
        for (let j = 0; j < typeList.length; j++) {
          event.currentTarget = interactiveElements[i];
          this.notifyTarget(event, typeList[j]);
        }
    }
    propagationPath(target) {
      let path = [target];
      for (let depth = 0; depth < PROPAGATION_LIMIT && target !== this.rootTarget && target.parent; depth++) {
        if (!target.parent) throw new Error("Cannot find propagation path to disconnected target");
        path.push(target.parent);
        target = target.parent;
      }
      path.reverse();
      return path;
    }
    hitTestMoveRecursive(currentTarget, eventMode, location, testFn, pruneFn, ignore = false) {
      let childHit = false;
      if (this._interactivePrune(currentTarget)) return null;
      if (currentTarget.eventMode === "dynamic" || eventMode === "dynamic") {
        EventsTicker.pauseUpdate = false;
      }
      if (currentTarget.interactiveChildren && currentTarget.children && currentTarget.children.length > 0) {
        let children = currentTarget.children;
        let pruned = ignore || pruneFn(currentTarget, location);
        for (let i = children.length - 1; i >= 0; i--) {
          let child = children[i];
          let childHits = this.hitTestMoveRecursive(
            child,
            this._isInteractive(eventMode) ? eventMode : child.eventMode,
            location,
            testFn,
            pruneFn,
            pruned,
          );
          if (childHits) {
            if (childHits.length > 0 && !childHits[childHits.length - 1].parent) continue;
            if (childHits.length > 0 || currentTarget.isInteractive()) {
              childHits.push(currentTarget);
            }
            if (this._hitElements.length === 0) {
              this._hitElements = childHits;
            }
            childHit = true;
          }
        }
      }
      let isInteractiveMode = this._isInteractive(eventMode);
      let isInteractiveTarget = currentTarget.isInteractive();
      if (isInteractiveTarget) {
        this._allInteractiveElements.push(currentTarget);
      }
      return ignore || this._hitElements.length > 0
        ? null
        : childHit
          ? this._hitElements
          : isInteractiveMode && !pruneFn(currentTarget, location) && testFn(currentTarget, location)
            ? isInteractiveTarget
              ? [currentTarget]
              : []
            : null;
    }
    hitTestRecursive(currentTarget, eventMode, location, testFn, pruneFn) {
      if (this._interactivePrune(currentTarget) || pruneFn(currentTarget, location)) return null;
      if (currentTarget.eventMode === "dynamic" || eventMode === "dynamic") {
        EventsTicker.pauseUpdate = false;
      }
      if (currentTarget.interactiveChildren && currentTarget.children) {
        let children = currentTarget.children;
        let childLocation = location;
        for (let i = children.length - 1; i >= 0; i--) {
          let child = children[i];
          let childHits = this.hitTestRecursive(
            child,
            this._isInteractive(eventMode) ? eventMode : child.eventMode,
            childLocation,
            testFn,
            pruneFn,
          );
          if (childHits) {
            if (childHits.length > 0 && !childHits[childHits.length - 1].parent) continue;
            let isInteractiveCurrent = currentTarget.isInteractive();
            if (childHits.length > 0 || isInteractiveCurrent) {
              childHits.push(currentTarget);
            }
            return childHits;
          }
        }
      }
      let isInteractiveMode = this._isInteractive(eventMode);
      let isInteractiveTarget = currentTarget.isInteractive();
      return isInteractiveMode && testFn(currentTarget, location) ? (isInteractiveTarget ? [currentTarget] : []) : null;
    }
    _isInteractive(eventMode) {
      return eventMode === "static" || eventMode === "dynamic";
    }
    _interactivePrune(target) {
      return (
        !target ||
        !target.visible ||
        !target.renderable ||
        !target.measurable ||
        target.eventMode === "none" ||
        (target.eventMode === "passive" && !target.interactiveChildren)
      );
    }
    hitPruneFn(container, location) {
      if (
        container.hitArea &&
        (container.worldTransform.applyInverse(location, tempLocalMapping),
        !container.hitArea.contains(tempLocalMapping.x, tempLocalMapping.y))
      )
        return true;
      if (container.effects && container.effects.length)
        for (let i = 0; i < container.effects.length; i++) {
          let effect = container.effects[i];
          if (effect.containsPoint && !effect.containsPoint(location, this.hitTestFn)) return true;
        }
      return false;
    }
    hitTestFn(container, location) {
      return container.hitArea
        ? true
        : container?.containsPoint
          ? (container.worldTransform.applyInverse(location, tempLocalMapping),
            container.containsPoint(tempLocalMapping))
          : false;
    }
    notifyTarget(event, type, emitHandler = true) {
      if (!event.currentTarget.isInteractive()) return;
      type ?? (type = event.type);
      if (emitHandler) {
        let handlerName = eventHandlerNameCache[type] ?? (eventHandlerNameCache[type] = `on${type}`);
        event.currentTarget[handlerName]?.(event);
      }
      let listenerType =
        event.eventPhase === event.CAPTURING_PHASE || event.eventPhase === event.AT_TARGET
          ? (captureTypeNameCache[type] ?? (captureTypeNameCache[type] = `${type}capture`))
          : type;
      this._notifyListeners(event, listenerType);
      if (event.eventPhase === event.AT_TARGET) {
        this._notifyListeners(event, type);
      }
    }
    mapPointerDown(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let pointerEvent = this.createPointerEvent(from);
      this.dispatchEvent(pointerEvent, "pointerdown");
      if (pointerEvent.pointerType === "touch") this.dispatchEvent(pointerEvent, "touchstart");
      else if (pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen") {
        let isRightButton = pointerEvent.button === 2;
        this.dispatchEvent(pointerEvent, isRightButton ? "rightdown" : "mousedown");
      }
      let trackedData = this.trackingData(from.pointerId);
      trackedData.pressTargetsByButton[from.button] = pointerEvent.composedPath();
      this.freeEvent(pointerEvent);
    }
    mapPointerMove(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      this._allInteractiveElements.length = 0;
      this._hitElements.length = 0;
      this._isPointerMoveEvent = true;
      let pointerEvent = this.createPointerEvent(from);
      this._isPointerMoveEvent = false;
      let isMouseOrPen = pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen";
      let trackedData = this.trackingData(from.pointerId);
      let mountedTarget = this.findMountedTarget(trackedData.overTargets);
      if (trackedData.overTargets?.length > 0 && mountedTarget !== pointerEvent.target) {
        let outType = from.type === "mousemove" ? "mouseout" : "pointerout";
        let outEvent = this.createPointerEvent(from, outType, mountedTarget);
        this.dispatchEvent(outEvent, "pointerout");
        if (isMouseOrPen) {
          this.dispatchEvent(outEvent, "mouseout");
        }
        if (!pointerEvent.composedPath().includes(mountedTarget)) {
          let leaveEvent = this.createPointerEvent(from, "pointerleave", mountedTarget);
          for (
            leaveEvent.eventPhase = leaveEvent.AT_TARGET;
            leaveEvent.target && !pointerEvent.composedPath().includes(leaveEvent.target);
          ) {
            leaveEvent.currentTarget = leaveEvent.target;
            this.notifyTarget(leaveEvent);
            if (isMouseOrPen) {
              this.notifyTarget(leaveEvent, "mouseleave");
            }
            leaveEvent.target = leaveEvent.target.parent;
          }
          this.freeEvent(leaveEvent);
        }
        this.freeEvent(outEvent);
      }
      if (mountedTarget !== pointerEvent.target) {
        let overType = from.type === "mousemove" ? "mouseover" : "pointerover";
        let overEvent = this.clonePointerEvent(pointerEvent, overType);
        this.dispatchEvent(overEvent, "pointerover");
        if (isMouseOrPen) {
          this.dispatchEvent(overEvent, "mouseover");
        }
        let ancestor = mountedTarget?.parent;
        for (; ancestor && ancestor !== this.rootTarget.parent && ancestor !== pointerEvent.target;)
          ancestor = ancestor.parent;
        if (!ancestor || ancestor === this.rootTarget.parent) {
          let enterEvent = this.clonePointerEvent(pointerEvent, "pointerenter");
          for (
            enterEvent.eventPhase = enterEvent.AT_TARGET;
            enterEvent.target && enterEvent.target !== mountedTarget && enterEvent.target !== this.rootTarget.parent;
          ) {
            enterEvent.currentTarget = enterEvent.target;
            this.notifyTarget(enterEvent);
            if (isMouseOrPen) {
              this.notifyTarget(enterEvent, "mouseenter");
            }
            enterEvent.target = enterEvent.target.parent;
          }
          this.freeEvent(enterEvent);
        }
        this.freeEvent(overEvent);
      }
      let eventTypes = [];
      let enableGlobalMoveEvents = this.enableGlobalMoveEvents ?? true;
      if (this.moveOnAll) {
        eventTypes.push("pointermove");
      } else {
        this.dispatchEvent(pointerEvent, "pointermove");
      }
      if (enableGlobalMoveEvents) {
        eventTypes.push("globalpointermove");
      }
      if (pointerEvent.pointerType === "touch") {
        if (this.moveOnAll) {
          eventTypes.splice(1, 0, "touchmove");
        } else {
          this.dispatchEvent(pointerEvent, "touchmove");
        }
        if (enableGlobalMoveEvents) {
          eventTypes.push("globaltouchmove");
        }
      }
      if (isMouseOrPen) {
        if (this.moveOnAll) {
          eventTypes.splice(1, 0, "mousemove");
        } else {
          this.dispatchEvent(pointerEvent, "mousemove");
        }
        if (enableGlobalMoveEvents) {
          eventTypes.push("globalmousemove");
        }
        this.cursor = pointerEvent.target?.cursor;
      }
      if (eventTypes.length > 0) {
        this.all(pointerEvent, eventTypes);
      }
      this._allInteractiveElements.length = 0;
      this._hitElements.length = 0;
      trackedData.overTargets = pointerEvent.composedPath();
      this.freeEvent(pointerEvent);
    }
    mapPointerOver(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let trackedData = this.trackingData(from.pointerId);
      let pointerEvent = this.createPointerEvent(from);
      let isMouseOrPen = pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen";
      this.dispatchEvent(pointerEvent, "pointerover");
      if (isMouseOrPen) {
        this.dispatchEvent(pointerEvent, "mouseover");
      }
      if (pointerEvent.pointerType === "mouse") {
        this.cursor = pointerEvent.target?.cursor;
      }
      let enterEvent = this.clonePointerEvent(pointerEvent, "pointerenter");
      for (
        enterEvent.eventPhase = enterEvent.AT_TARGET;
        enterEvent.target && enterEvent.target !== this.rootTarget.parent;
      ) {
        enterEvent.currentTarget = enterEvent.target;
        this.notifyTarget(enterEvent);
        if (isMouseOrPen) {
          this.notifyTarget(enterEvent, "mouseenter");
        }
        enterEvent.target = enterEvent.target.parent;
      }
      trackedData.overTargets = pointerEvent.composedPath();
      this.freeEvent(pointerEvent);
      this.freeEvent(enterEvent);
    }
    mapPointerOut(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let trackedData = this.trackingData(from.pointerId);
      if (trackedData.overTargets) {
        let isMouseOrPen = from.pointerType === "mouse" || from.pointerType === "pen";
        let mountedTarget = this.findMountedTarget(trackedData.overTargets);
        let pointerEvent = this.createPointerEvent(from, "pointerout", mountedTarget);
        this.dispatchEvent(pointerEvent);
        if (isMouseOrPen) {
          this.dispatchEvent(pointerEvent, "mouseout");
        }
        let leaveEvent = this.createPointerEvent(from, "pointerleave", mountedTarget);
        for (
          leaveEvent.eventPhase = leaveEvent.AT_TARGET;
          leaveEvent.target && leaveEvent.target !== this.rootTarget.parent;
        ) {
          leaveEvent.currentTarget = leaveEvent.target;
          this.notifyTarget(leaveEvent);
          if (isMouseOrPen) {
            this.notifyTarget(leaveEvent, "mouseleave");
          }
          leaveEvent.target = leaveEvent.target.parent;
        }
        trackedData.overTargets = null;
        this.freeEvent(pointerEvent);
        this.freeEvent(leaveEvent);
      }
      this.cursor = null;
    }
    mapPointerUp(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let now = performance.now();
      let pointerEvent = this.createPointerEvent(from);
      this.dispatchEvent(pointerEvent, "pointerup");
      if (pointerEvent.pointerType === "touch") this.dispatchEvent(pointerEvent, "touchend");
      else if (pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen") {
        let isRightButton = pointerEvent.button === 2;
        this.dispatchEvent(pointerEvent, isRightButton ? "rightup" : "mouseup");
      }
      let trackedData = this.trackingData(from.pointerId);
      let mountedTarget = this.findMountedTarget(trackedData.pressTargetsByButton[from.button]);
      let clickTarget = mountedTarget;
      if (mountedTarget && !pointerEvent.composedPath().includes(mountedTarget)) {
        let outsideTarget = mountedTarget;
        for (; outsideTarget && !pointerEvent.composedPath().includes(outsideTarget);) {
          pointerEvent.currentTarget = outsideTarget;
          this.notifyTarget(pointerEvent, "pointerupoutside");
          if (pointerEvent.pointerType === "touch") this.notifyTarget(pointerEvent, "touchendoutside");
          else if (pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen") {
            let isRightButtonOutside = pointerEvent.button === 2;
            this.notifyTarget(pointerEvent, isRightButtonOutside ? "rightupoutside" : "mouseupoutside");
          }
          outsideTarget = outsideTarget.parent;
        }
        delete trackedData.pressTargetsByButton[from.button];
        clickTarget = outsideTarget;
      }
      if (clickTarget) {
        let clickEvent = this.clonePointerEvent(pointerEvent, "click");
        clickEvent.target = clickTarget;
        clickEvent.path = null;
        if (!trackedData.clicksByButton[from.button]) {
          trackedData.clicksByButton[from.button] = { clickCount: 0, target: clickEvent.target, timeStamp: now };
        }
        let clickRecord = trackedData.clicksByButton[from.button];
        if (clickRecord.target === clickEvent.target && now - clickRecord.timeStamp < 200) {
          ++clickRecord.clickCount;
        } else {
          clickRecord.clickCount = 1;
        }
        clickRecord.target = clickEvent.target;
        clickRecord.timeStamp = now;
        clickEvent.detail = clickRecord.clickCount;
        if (clickEvent.pointerType === "mouse") {
          let isRightButton = clickEvent.button === 2;
          this.dispatchEvent(clickEvent, isRightButton ? "rightclick" : "click");
        } else if (clickEvent.pointerType === "touch") {
          this.dispatchEvent(clickEvent, "tap");
        }
        this.dispatchEvent(clickEvent, "pointertap");
        this.freeEvent(clickEvent);
      }
      this.freeEvent(pointerEvent);
    }
    mapPointerUpOutside(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let trackedData = this.trackingData(from.pointerId);
      let mountedTarget = this.findMountedTarget(trackedData.pressTargetsByButton[from.button]);
      let pointerEvent = this.createPointerEvent(from);
      if (mountedTarget) {
        let target = mountedTarget;
        for (; target;) {
          pointerEvent.currentTarget = target;
          this.notifyTarget(pointerEvent, "pointerupoutside");
          if (pointerEvent.pointerType === "touch") {
            this.notifyTarget(pointerEvent, "touchendoutside");
          } else {
            if (pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen") {
              this.notifyTarget(pointerEvent, pointerEvent.button === 2 ? "rightupoutside" : "mouseupoutside");
            }
          }
          target = target.parent;
        }
        delete trackedData.pressTargetsByButton[from.button];
      }
      this.freeEvent(pointerEvent);
    }
    mapWheel(from) {
      if (!(from instanceof FederatedWheelEvent)) {
        warn("EventBoundary cannot map a non-wheel event as a wheel event");
        return;
      }
      let wheelEvent = this.createWheelEvent(from);
      this.dispatchEvent(wheelEvent);
      this.freeEvent(wheelEvent);
    }
    mapContextMenu(from) {
      if (!(from instanceof FederatedPointerEvent)) {
        warn("EventBoundary cannot map a non-pointer event as a pointer event");
        return;
      }
      let pointerEvent = this.createPointerEvent(from);
      this.dispatchEvent(pointerEvent, "contextmenu");
      this.freeEvent(pointerEvent);
    }
    findMountedTarget(trackingPath) {
      if (!trackingPath) return null;
      let mounted = trackingPath[0];
      for (let index = 1; index < trackingPath.length && trackingPath[index].parent === mounted; index++)
        mounted = trackingPath[index];
      return mounted;
    }
    createPointerEvent(from, type, target) {
      let pointerEvent = this.allocateEvent(FederatedPointerEvent);
      this.copyPointerData(from, pointerEvent);
      this.copyMouseData(from, pointerEvent);
      this.copyData(from, pointerEvent);
      pointerEvent.nativeEvent = from.nativeEvent;
      pointerEvent.originalEvent = from;
      pointerEvent.target =
        target ?? this.hitTest(pointerEvent.global.x, pointerEvent.global.y) ?? this._hitElements[0];
      if (typeof type == "string") {
        pointerEvent.type = type;
      }
      return pointerEvent;
    }
    createWheelEvent(from) {
      let wheelEvent = this.allocateEvent(FederatedWheelEvent);
      this.copyWheelData(from, wheelEvent);
      this.copyMouseData(from, wheelEvent);
      this.copyData(from, wheelEvent);
      wheelEvent.nativeEvent = from.nativeEvent;
      wheelEvent.originalEvent = from;
      wheelEvent.target = this.hitTest(wheelEvent.global.x, wheelEvent.global.y);
      return wheelEvent;
    }
    clonePointerEvent(from, type) {
      let cloned = this.allocateEvent(FederatedPointerEvent);
      cloned.nativeEvent = from.nativeEvent;
      cloned.originalEvent = from.originalEvent;
      this.copyPointerData(from, cloned);
      this.copyMouseData(from, cloned);
      this.copyData(from, cloned);
      cloned.target = from.target;
      cloned.path = from.composedPath().slice();
      cloned.type = type ?? cloned.type;
      return cloned;
    }
    copyWheelData(from, to) {
      to.deltaMode = from.deltaMode;
      to.deltaX = from.deltaX;
      to.deltaY = from.deltaY;
      to.deltaZ = from.deltaZ;
    }
    copyPointerData(from, to) {
      if (from instanceof FederatedPointerEvent && to instanceof FederatedPointerEvent) {
        to.pointerId = from.pointerId;
        to.width = from.width;
        to.height = from.height;
        to.isPrimary = from.isPrimary;
        to.pointerType = from.pointerType;
        to.pressure = from.pressure;
        to.tangentialPressure = from.tangentialPressure;
        to.tiltX = from.tiltX;
        to.tiltY = from.tiltY;
        to.twist = from.twist;
        to.persistentDeviceId = from.persistentDeviceId;
      }
    }
    copyMouseData(from, to) {
      if (from instanceof FederatedMouseEvent && to instanceof FederatedMouseEvent) {
        to.altKey = from.altKey;
        to.button = from.button;
        to.buttons = from.buttons;
        to.client.copyFrom(from.client);
        to.ctrlKey = from.ctrlKey;
        to.metaKey = from.metaKey;
        to.movement.copyFrom(from.movement);
        to.screen.copyFrom(from.screen);
        to.shiftKey = from.shiftKey;
        to.global.copyFrom(from.global);
      }
    }
    copyData(from, to) {
      to.isTrusted = from.isTrusted;
      to.srcElement = from.srcElement;
      to.timeStamp = performance.now();
      to.type = from.type;
      to.detail = from.detail;
      to.view = from.view;
      to.which = from.which;
      to.layer.copyFrom(from.layer);
      to.page.copyFrom(from.page);
    }
    trackingData(pointerId) {
      if (!this.mappingState.trackingData[pointerId]) {
        this.mappingState.trackingData[pointerId] = { pressTargetsByButton: {}, clicksByButton: {}, overTarget: null };
      }
      return this.mappingState.trackingData[pointerId];
    }
    allocateEvent(eventClass) {
      if (!this.eventPool.has(eventClass)) {
        this.eventPool.set(eventClass, []);
      }
      let event = this.eventPool.get(eventClass).pop() || new eventClass(this);
      event.eventPhase = event.NONE;
      event.currentTarget = null;
      event.defaultPrevented = false;
      event.path = null;
      event.target = null;
      return event;
    }
    freeEvent(event) {
      if (event.manager !== this) throw new Error("It is illegal to free an event not managed by this EventBoundary!");
      let eventClass = event.constructor;
      if (!this.eventPool.has(eventClass)) {
        this.eventPool.set(eventClass, []);
      }
      this.eventPool.get(eventClass).push(event);
    }
    _notifyListeners(event, type) {
      let listeners = event.currentTarget._events[type];
      if (listeners)
        if ("fn" in listeners) {
          if (listeners.once) {
            event.currentTarget.removeListener(type, listeners.fn, void 0, true);
          }
          listeners.fn.call(listeners.context, event);
        } else
          for (
            let index = 0, length = listeners.length;
            index < length && !event.propagationImmediatelyStopped;
            index++
          ) {
            if (listeners[index].once) {
              event.currentTarget.removeListener(type, listeners[index].fn, void 0, true);
            }
            listeners[index].fn.call(listeners[index].context, event);
          }
    }
  };
});
