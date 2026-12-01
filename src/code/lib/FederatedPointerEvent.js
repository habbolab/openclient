var FederatedPointerEvent;
var initFederatedPointerEvent = __esm(() => {
  "use strict";

  initFederatedMouseEvent();
  FederatedPointerEvent = class extends FederatedMouseEvent {
    static {
      __name(this, "FederatedPointerEvent");
    }
    constructor() {
      super(...arguments);
      this.width = 0;
      this.height = 0;
      this.isPrimary = false;
      this.persistentDeviceId = 0;
    }
    getCoalescedEvents() {
      return this.type === "pointermove" || this.type === "mousemove" || this.type === "touchmove" ? [this] : [];
    }
    getPredictedEvents() {
      throw new Error("getPredictedEvents is not supported!");
    }
  };
});
