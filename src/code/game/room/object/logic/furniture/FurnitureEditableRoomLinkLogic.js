var FurnitureEditableRoomLinkLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureEditableRoomLinkLogic");
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let actions = xml.child("action");
    if (actions.length() !== 0) {
      let [action] = actions.toArray();
      if (action != null && action instanceof Object && "attribute" in action) {
        this.object
          .getModelController()
          .setString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK, String(action.attribute("link")));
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
  setAnimationState(state) {
    if (this.object == null) return;
    this.object.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, state, false);
  }
  onFakeAnimationOver = __name(() => {
    this.setAnimationState(0);
  }, "onFakeAnimationOver");
};
