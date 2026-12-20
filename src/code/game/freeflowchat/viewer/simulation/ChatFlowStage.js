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
    for (let bubble of this._bubbles)
      if (bubble.isSpacer) {
        bubble.dispose();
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
    let entity;
    if (!this._lineByLineMode && pooledChatBubble.width < this.MINIMUM_COLLIDER_WIDTH) {
      entity = new ChatBubbleSimulationWithLimitedWideRect(pooledChatBubble);
    } else {
      entity = new ChatBubbleSimulationEntity(pooledChatBubble, this._lineByLineMode);
    }
    let flashPoint = new FlashPoint(
      pooledChatBubble.userScreenPos.x - entity.visualRect.width / 2,
      component.chatFlowViewer?.viewBottom ?? 0,
    );
    if (roomCanvasScreenOffset != null) {
      flashPoint.x -= roomCanvasScreenOffset.x;
    }
    flashPoint.y -= pooledChatBubble.overlap?.y ?? 0;
    flashPoint.x -= pooledChatBubble.overlap?.x ?? 0;
    entity.initializePosition(flashPoint.x, flashPoint.y);
    if (this._attractionEnabled && !this._lineByLineMode) {
      for (let i = 0; i < ChatFlowStage.MAX_ITERATIONS / 2; i++) {
        let totalAttraction = 0;
        for (let other of this._bubbles)
          totalAttraction += this._gravity.getAttraction(
            entity,
            other,
            ChatFlowGravity.INPUT_GRAVITY_COEFFICIENT,
            ChatFlowGravity.INPUT_GRAVITY_MAX_IMPULSE,
          );
        entity.x += totalAttraction;
      }
      let targetX = entity.x;
      let wideRectEntity = null;
      let userX = pooledChatBubble.userScreenPos.x - (roomCanvasScreenOffset?.x ?? 0);
      if (entity.x > userX - ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN) {
        targetX = userX - ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN;
        if (entity.hasWideRect) {
          wideRectEntity = entity;
          let offsetDelta = entity.x - targetX;
          wideRectEntity.wideRectOffset += offsetDelta;
          wideRectEntity.wideRectOffset = Math.min(0, wideRectEntity.wideRectOffset);
        }
      } else if (
        entity.x + entity.visualRect.width < userX + ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN &&
        ((targetX = userX - entity.visualRect.width + ChatFlowGravity.INPUT_GRAVITY_USERPOS_MARGIN), entity.hasWideRect)
      ) {
        wideRectEntity = entity;
        let offsetDelta = entity.x - targetX;
        wideRectEntity.wideRectOffset += offsetDelta;
        wideRectEntity.wideRectOffset = Math.max(
          -(wideRectEntity.wideRect.width - wideRectEntity.visualRect.width),
          wideRectEntity.wideRectOffset,
        );
      }
      entity.x = targetX;
      flashPoint.x = targetX;
    }
    this._bubbles.push(entity);
    flashPoint.x -= pooledChatBubble.overlap?.x ?? 0;
    if (this._lineByLineMode) {
      this._lastMoveUpTime = this._simulationTime;
    }
    return flashPoint;
  }
  update(deltaTime) {
    this._simulationTime += deltaTime;
    for (let bubble of this._bubbles)
      if (!bubble.isSpacer) {
        bubble.syncToUserScreenPosition();
      }
    this.simulate();
    if (this._lastMoveUpTime + this._scrollUpTimerDelay < this._simulationTime) {
      this.scrollUp();
      this._lastMoveUpTime = this._simulationTime;
    }
    for (let i = 0; i < this._bubbles.length; i++) {
      let bubble = this._bubbles[i];
      bubble.syncToVisualization();
      if (!bubble.isSpacer) {
        bubble.fullHeightCollision = false;
        if (i > 0 && bubble.visualizationHasHitMargin) {
          bubble.fullHeightCollision = true;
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
    for (let bubble of this._bubbles) bubble.readyToRecycle = true;
    this.update(0);
    component?.chatFlowViewer?.update(0);
  }
  resize(width, height) {
    let component = this._component;
    if (component?.chatFlowViewer == null) return;
    let viewBottom = component.chatFlowViewer.viewBottom;
    if (this._lastViewBottom !== viewBottom)
      if (this._lastViewBottom < viewBottom) {
        let deltaY = viewBottom - this._lastViewBottom;
        for (let bubble of this._bubbles) {
          bubble.y += deltaY;
          bubble.syncToVisualization(true);
        }
      } else {
        let deltaY = this._lastViewBottom - viewBottom;
        for (let bubble of this._bubbles) {
          bubble.y -= deltaY;
          bubble.syncToVisualization(true);
        }
      }
    this._lastViewBottom = viewBottom;
  }
  simulate() {
    for (let i = 0; i < ChatFlowStage.MAX_ITERATIONS; i++) {
      let collisions = [];
      for (let bubble of this._bubbles) {
        bubble.resetSimulationStep();
        for (let other of this._bubbles)
          if (bubble !== other && bubble.intersectsWith(other)) {
            collisions.push(new ChatBubbleCollisionEvent(bubble, other));
          }
      }
      if (collisions.length === 0) break;
      if (this._lineByLineMode)
        for (let collision of collisions) {
          if (!collision.first.hasCollidedWith(collision.second) && !collision.second.hasCollidedWith(collision.first))
            if (collision.areSameY) collision.older.addVerticalImpulse(-collision.older.wideRect.height);
            else {
              let topBottomY = collision.first.visualIntertersectsWith(collision.second)
                ? collision.top.visualRect.bottom
                : collision.top.wideRect.bottom;
              collision.top.addVerticalImpulse(-(topBottomY - collision.bottom.y + 1));
            }
          collision.first.addCollisionHandled(collision.second);
          collision.second.addCollisionHandled(collision.first);
        }
      else
        for (let collision of collisions)
          if (
            !collision.first.hasCollidedWith(collision.second) &&
            !collision.second.hasCollidedWith(collision.first)
          ) {
            let leftX =
              collision.left instanceof ChatBubbleSimulationWithLimitedWideRect
                ? collision.left.wideRectOffset + collision.left.x
                : collision.left.x;
            let rightX =
              collision.right instanceof ChatBubbleSimulationWithLimitedWideRect
                ? collision.right.wideRectOffset + collision.right.x
                : collision.right.x;
            let leftWidth =
              collision.left instanceof ChatBubbleSimulationWithLimitedWideRect
                ? collision.left.wideRect.width
                : collision.left.visualRect.width;
            let sidewaysImpulse = Math.abs(leftX + leftWidth - rightX) / 2;
            if (sidewaysImpulse <= ChatFlowStage.MAX_COLLISION_SIDEWAYS_IMPULSE) {
              collision.left.addHorizontalImpulse(-sidewaysImpulse);
              collision.right.addHorizontalImpulse(sidewaysImpulse + 1);
            } else {
              if (collision.areSameY) {
                collision.older.addVerticalImpulse(-collision.older.visualRect.height);
              } else {
                collision.top.addVerticalImpulse(-(collision.top.visualRect.bottom - collision.bottom.y + 1));
              }
            }
            collision.first.addCollisionHandled(collision.second);
            collision.second.addCollisionHandled(collision.first);
          }
      for (let bubble of this._bubbles) bubble.applyImpulseForces(ChatFlowStage.MOVE_UP_IMPULSE_LIMIT);
    }
  }
  scrollUp() {
    let component = this._component;
    if (component?.chatFlowViewer != null) {
      for (let bubble of this._bubbles) {
        if (this._attractionEnabled)
          for (let other of this._bubbles)
            if (bubble !== other) {
              bubble.x += this._gravity.getAttraction(bubble, other);
            }
        bubble.y -= ChatFlowStage.MOVE_UP_AMOUNT_PIXELS;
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
    for (let bubble of this._bubbles)
      if (bubble.visualRect.bottom < -10 || bubble.readyToRecycle) {
        bubble.readyToRecycle = true;
        if (!this._toRemove.includes(bubble)) {
          this._toRemove.push(bubble);
        }
      }
    if (this._toRemove.length > 0) {
      for (let bubble of this._toRemove) {
        let index = this._bubbles.indexOf(bubble);
        bubble.dispose();
        if (index >= 0) {
          this._bubbles.splice(index, 1);
        }
      }
      this._toRemove = [];
    }
  }
};
