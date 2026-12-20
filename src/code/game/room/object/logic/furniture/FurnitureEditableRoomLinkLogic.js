var FurnitureEditableRoomLinkLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureEditableRoomLinkLogic");
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("action");
    if (t.length() !== 0) {
      let [r] = t.toArray();
      if (r != null && r instanceof Object && "attribute" in r) {
        this.object
          .getModelController()
          .setString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK, String(r.attribute("link")));
      }
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.ROOM_LINK]);
  }
  useObject() {
    this.setAnimationState(1);
    let timer = new Timer(2500);
    timer.addEventListener(TimerEvent.TIMER, () => this.onFakeAnimationOver());
    timer.start();
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.ROOM_LINK, this.object),
      );
    }
  }
  setAnimationState(e) {
    if (this.object == null) return;
    this.object.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, e, false);
  }
  onFakeAnimationOver = __name(() => {
    this.setAnimationState(0);
  }, "onFakeAnimationOver");
};
