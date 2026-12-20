var FurnitureAchievementResolutionLogic = class FurnitureAchievementResolutionLogic extends FurnitureBadgeDisplayLogic {
  static {
    __name(this, "FurnitureAchievementResolutionLogic");
  }
  static STATE_RESOLUTION_NOT_STARTED = 0;
  static STATE_RESOLUTION_IN_PROGRESS = 1;
  static STATE_RESOLUTION_ACHIEVED = 2;
  static STATE_RESOLUTION_FAILED = 3;
  static ACH_NOT_SET = "ACH_0";
  static BADGE_VISIBLE_IN_STATE = 2;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_OPEN,
      RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_ENGRAVING,
      RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_FAILED,
      RoomObjectBadgeAssetEvent.LOAD_BADGE,
    ]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let t = roomObjectUpdateMessage instanceof RoomObjectGroupBadgeUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null && t.assetName !== "loading_icon" && this.object != null) {
      this.object
        .getModelController()
        .setNumber(
          RoomObjectVariableEnum.FURNITURE_BADGE_VISIBLE_IN_STATE,
          FurnitureAchievementResolutionLogic.BADGE_VISIBLE_IN_STATE,
        );
    }
    let r = roomObjectUpdateMessage instanceof RoomObjectSelectedMessage ? roomObjectUpdateMessage : null;
    if (r != null && !r.selected && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU, this.object),
      );
    }
  }
  useObject() {
    if (this.object == null) return;
    let e = null;
    switch (this.object.getState(0)) {
      case FurnitureAchievementResolutionLogic.STATE_RESOLUTION_NOT_STARTED:
      case FurnitureAchievementResolutionLogic.STATE_RESOLUTION_IN_PROGRESS:
        e = RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_OPEN;
        break;
      case FurnitureAchievementResolutionLogic.STATE_RESOLUTION_ACHIEVED:
        e = RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_ENGRAVING;
        break;
      case FurnitureAchievementResolutionLogic.STATE_RESOLUTION_FAILED:
        e = RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_FAILED;
        break;
    }
    if (e != null) {
      this.eventDispatcher?.dispatchEvent?.(new RoomObjectWidgetRequestEvent(e, this.object));
    }
  }
  updateBadge(e) {
    if (e !== FurnitureAchievementResolutionLogic.ACH_NOT_SET) {
      super.updateBadge(e);
    }
  }
};
