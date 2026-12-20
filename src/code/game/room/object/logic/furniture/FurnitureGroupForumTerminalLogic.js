var FurnitureGroupForumTerminalLogic = class extends FurnitureGuildCustomizedLogic {
  static {
    __name(this, "FurnitureGroupForumTerminalLogic");
  }
  openContextMenu() {}
  updateGuildId(guildId) {
    super.updateGuildId(guildId);
    this.object
      ?.getModelController()
      ?.setString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK, `groupforum/${guildId}`);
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
