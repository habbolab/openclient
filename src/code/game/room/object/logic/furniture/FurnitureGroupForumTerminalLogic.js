var FurnitureGroupForumTerminalLogic = class extends FurnitureGuildCustomizedLogic {
  static {
    __name(this, "FurnitureGroupForumTerminalLogic");
  }
  openContextMenu() {}
  updateGuildId(e) {
    super.updateGuildId(e);
    this.object?.getModelController()?.setString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK, `groupforum/${e}`);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.INTERNAL_LINK, this.object),
      );
    }
    super.useObject();
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.INTERNAL_LINK]);
  }
};
