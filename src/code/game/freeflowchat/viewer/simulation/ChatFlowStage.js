var ChatFlowStage = class ChatFlowStage {
  static {
    __name(this, "ChatFlowStage");
  }
  static MOVE_UP_AMOUNT_PIXELS = 19;
  static CLEANUP_TIMER_DELAY = 5e3;
  static MOVE_UP_TIMER_DEFAULT = 1e4;
  static MAX_ITERATIONS = 20;
  static MAX_COLLISION_SIDEWAYS_IMPULSE = 15;
  static MOVE_UP_IMPULSE_LIMIT = 8;
  MINIMUM_COLLIDER_WIDTH = ChatBubbleSimulationWithLimitedWideRect.WIDERECT_WIDTH;
  _component;
  _simulationTime = 0;
  _lastMoveUpTime = 0;
  _lastCleanupTime = 0;
  _gravity = new ChatFlowGravity();
  _bubbles = [];
  _toRemove = [];
  _lineByLineMode = false;
  _scrollUpTimerDelay = ChatFlowStage.MOVE_UP_TIMER_DEFAULT;
  _attractionEnabled = true;
  _isScrolling = false;
  _lastViewBottom = 0;
  constructor(component) {
    this._component = component;
    this._component.registerUpdateReceiver(this, 2);
    this.refreshSettings();
  }
  refreshSettings() {
    let roomChatSettings = this._component?.roomChatSettings;
    if (roomChatSettings != null)
      switch (
        ((this._lineByLineMode = roomChatSettings.mode === RoomChatSettings.CHAT_MODE_LINE_BY_LINE),
        (this._attractionEnabled = !this._lineByLineMode),
        roomChatSettings.scrollSpeed)
      ) {
        case RoomChatSettings.CHAT_SCROLL_SPEED_FAST:
          this._scrollUpTimerDelay = 3e3;
          break;
        case RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL:
          this._scrollUpTimerDelay = 6e3;
          break;
        case RoomChatSettings.CHAT_SCROLL_SPEED_SLOW:
          this._scrollUpTimerDelay = 12e3;
          break;
      }
    this._isScrolling = false;
  }
  dispose() {
    if (this._component != null) {
      this._component.removeUpdateReceiver(this);
      this._component = null;
    }
    for (let e of this._bubbles)
      if (e.isSpacer) {
        e.dispose();
      }
    this._bubbles.length = 0;
    this._toRemove.length = 0;
  }
  get disposed() {
    return this._component == null;
  }
  insertBubble(pooledChatBubble) {
    let component = this._component;
    if (this._lastViewBottom === 0) {
      this._lastViewBottom = component.chatFlowViewer?.viewBottom ?? 0;
    }
    let roomCanvasScreenOffset = component.getRoomCanvasScreenOffset(pooledChatBubble.roomId);
    pooledChatBubble.roomPanOffsetX = roomCanvasScreenOffset != null ? roomCanvasScreenOffset.x : 0;
    let a;
    if (!this._lineByLineMode && pooledChatBubble.width < this.MINIMUM_COLLIDER_WIDTH) {
      a = new ChatBubbleSimulationWithLimitedWideRect(pooledChatBubble);
    } else {
      a = new ChatBubbleSimulationEntity(pooledChatBubble, this._lineByLineMode);
    }
    let flashPoint = new FlashPoint(
      pooledChatBubble.userScreenPos.x - a.visualRect.width / 2,
      component.chatFlowViewer?.viewBottom ?? 0,
    );
    if (roomCanvasScreenOffset != null) {
      flashPoint.x -= roomCanvasScreenOffset.x;
    }
    flashPoint.y -= pooledChatBubble.overlap?.y ?? 0;
    flashPoint.x -= pooledChatBubble.overlap?.x ?? 0;
    a.initializePosition(flashPoint.x, flashPoint.y);
    if (this._attractionEnabled && !this._lineByLineMode) {
      for (let i = 0; i < ChatFlowStage.MAX_ITERATIONS / 2; i++) {
        let l = 0;
        for (let b of this._bubbles)
          l += this._gravity.getAttraction(
            a,
            b,
            ChatFlowGravity.INPUT_GRAVITY_COEFFICIENT,
            ChatFlowGravity.INPUT_GRAVITY_MAX_IMPULSE,
          );
        a.x += l;
      }
      let o = a.x;
      let d = null;
      let c = pooledChatBubble.userScreenPos.x - (roomCanvasScreenOffset?.x ?? 0);
      if (a.x > c - ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN) {
        o = c - ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN;
        if (a.hasWideRect) {
          d = a;
          let f = a.x - o;
          d.wideRectOffset += f;
          d.wideRectOffset = Math.min(0, d.wideRectOffset);
        }
      } else if (
        a.x + a.visualRect.width < c + ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN &&
        ((o = c - a.visualRect.width + ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN), a.hasWideRect)
      ) {
        d = a;
        let f = a.x - o;
        d.wideRectOffset += f;
        d.wideRectOffset = Math.max(-(d.wideRect.width - d.visualRect.width), d.wideRectOffset);
      }
      a.x = o;
      flashPoint.x = o;
    }
    this._bubbles.push(a);
    flashPoint.x -= pooledChatBubble.overlap?.x ?? 0;
    if (this._lineByLineMode) {
      this._lastMoveUpTime = this._simulationTime;
    }
    return flashPoint;
  }
  update(e) {
    this._simulationTime += e;
    for (let t of this._bubbles)
      if (!t.isSpacer) {
        t.syncToUserScreenPosition();
      }
    this.simulate();
    if (this._lastMoveUpTime + this._scrollUpTimerDelay < this._simulationTime) {
      this.scrollUp();
      this._lastMoveUpTime = this._simulationTime;
    }
    for (let i = 0; i < this._bubbles.length; i++) {
      let r = this._bubbles[i];
      r.syncToVisualization();
      if (!r.isSpacer) {
        r.fullHeightCollision = false;
        if (i > 0 && r.visualizationHasHitMargin) {
          r.fullHeightCollision = true;
          this._bubbles[i - 1].fullHeightCollision = true;
        }
      }
    }
    if (this._lastCleanupTime + ChatFlowStage.CLEANUP_TIMER_DELAY < this._simulationTime) {
      this.cleanup();
      this._lastCleanupTime = this._simulationTime;
    }
  }
  clear() {
    let component = this._component;
    for (let t of this._bubbles) t.readyToRecycle = true;
    this.update(0);
    component?.chatFlowViewer?.update(0);
  }
  resize(e, t) {
    let component = this._component;
    if (component?.chatFlowViewer == null) return;
    let viewBottom = component.chatFlowViewer.viewBottom;
    if (this._lastViewBottom !== viewBottom)
      if (this._lastViewBottom < viewBottom) {
        let s = viewBottom - this._lastViewBottom;
        for (let o of this._bubbles) {
          o.y += s;
          o.syncToVisualization(true);
        }
      } else {
        let s = this._lastViewBottom - viewBottom;
        for (let o of this._bubbles) {
          o.y -= s;
          o.syncToVisualization(true);
        }
      }
    this._lastViewBottom = viewBottom;
  }
  simulate() {
    for (let i = 0; i < ChatFlowStage.MAX_ITERATIONS; i++) {
      let t = [];
      for (let r of this._bubbles) {
        r.resetSimulationStep();
        for (let a of this._bubbles)
          if (r !== a && r.intersectsWith(a)) {
            t.push(new ChatBubbleCollisionEvent(r, a));
          }
      }
      if (t.length === 0) break;
      if (this._lineByLineMode)
        for (let r of t) {
          if (!r.first.hasCollidedWith(r.second) && !r.second.hasCollidedWith(r.first))
            if (r.areSameY) r.older.addVerticalImpulse(-r.older.wideRect.height);
            else {
              let a = r.first.visualIntertersectsWith(r.second) ? r.top.visualRect.bottom : r.top.wideRect.bottom;
              r.top.addVerticalImpulse(-(a - r.bottom.y + 1));
            }
          r.first.addCollisionHandled(r.second);
          r.second.addCollisionHandled(r.first);
        }
      else
        for (let r of t)
          if (!r.first.hasCollidedWith(r.second) && !r.second.hasCollidedWith(r.first)) {
            let a =
              r.left instanceof ChatBubbleSimulationWithLimitedWideRect ? r.left.wideRectOffset + r.left.x : r.left.x;
            let s =
              r.right instanceof ChatBubbleSimulationWithLimitedWideRect
                ? r.right.wideRectOffset + r.right.x
                : r.right.x;
            let o =
              r.left instanceof ChatBubbleSimulationWithLimitedWideRect
                ? r.left.wideRect.width
                : r.left.visualRect.width;
            let d = Math.abs(a + o - s) / 2;
            if (d <= ChatFlowStage.MAX_COLLISION_SIDEWAYS_IMPULSE) {
              r.left.addHorizontalImpulse(-d);
              r.right.addHorizontalImpulse(d + 1);
            } else {
              if (r.areSameY) {
                r.older.addVerticalImpulse(-r.older.visualRect.height);
              } else {
                r.top.addVerticalImpulse(-(r.top.visualRect.bottom - r.bottom.y + 1));
              }
            }
            r.first.addCollisionHandled(r.second);
            r.second.addCollisionHandled(r.first);
          }
      for (let r of this._bubbles) r.applyImpulseForces(ChatFlowStage.MOVE_UP_IMPULSE_LIMIT);
    }
  }
  scrollUp() {
    let component = this._component;
    if (component?.chatFlowViewer != null) {
      for (let t of this._bubbles) {
        if (this._attractionEnabled)
          for (let r of this._bubbles)
            if (t !== r) {
              t.x += this._gravity.getAttraction(t, r);
            }
        t.y -= ChatFlowStage.MOVE_UP_AMOUNT_PIXELS;
      }
      if (this._lineByLineMode) {
        let newEmptySpace = component.chatBubbleFactory?.getNewEmptySpace(ChatFlowStage.MOVE_UP_AMOUNT_PIXELS);
        if (newEmptySpace != null) {
          this.insertBubble(newEmptySpace);
          this._bubbles[this._bubbles.length - 1].fullHeightCollision = true;
          this._bubbles[this._bubbles.length - 1].isSpacer = true;
        }
      }
      this.simulate();
    }
  }
  cleanup() {
    for (let e of this._bubbles)
      if (e.visualRect.bottom < -10 || e.readyToRecycle) {
        e.readyToRecycle = true;
        if (!this._toRemove.includes(e)) {
          this._toRemove.push(e);
        }
      }
    if (this._toRemove.length > 0) {
      for (let e of this._toRemove) {
        let index = this._bubbles.indexOf(e);
        e.dispose();
        if (index >= 0) {
          this._bubbles.splice(index, 1);
        }
      }
      this._toRemove = [];
    }
  }
};
