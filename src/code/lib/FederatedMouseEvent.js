var FederatedMouseEvent;
var initFederatedMouseEvent = __esm(() => {
  "use strict";

  initPoint();
  initFederatedEvent();
  FederatedMouseEvent = class extends FederatedEvent {
    static {
      __name(this, "FederatedMouseEvent");
    }
    constructor() {
      super(...arguments);
      this.client = new Point();
      this.movement = new Point();
      this.offset = new Point();
      this.global = new Point();
      this.screen = new Point();
    }
    get clientX() {
      return this.client.x;
    }
    get clientY() {
      return this.client.y;
    }
    get x() {
      return this.clientX;
    }
    get y() {
      return this.clientY;
    }
    get movementX() {
      return this.movement.x;
    }
    get movementY() {
      return this.movement.y;
    }
    get offsetX() {
      return this.offset.x;
    }
    get offsetY() {
      return this.offset.y;
    }
    get globalX() {
      return this.global.x;
    }
    get globalY() {
      return this.global.y;
    }
    get screenX() {
      return this.screen.x;
    }
    get screenY() {
      return this.screen.y;
    }
    getLocalPosition(container, point, globalPos) {
      return container.worldTransform.applyInverse(globalPos || this.global, point);
    }
    getModifierState(key) {
      return "getModifierState" in this.nativeEvent && this.nativeEvent.getModifierState(key);
    }
    initMouseEvent(
      type,
      bubbles,
      cancelable,
      view,
      detail,
      screenX,
      screenY,
      clientX,
      clientY,
      ctrlKey,
      altKey,
      shiftKey,
      metaKey,
      button,
      relatedTarget,
    ) {
      throw new Error("Method not implemented.");
    }
  };
});
