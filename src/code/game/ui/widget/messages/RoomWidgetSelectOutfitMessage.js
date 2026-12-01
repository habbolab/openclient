var RoomWidgetSelectOutfitMessage = class RoomWidgetSelectOutfitMessage extends RoomWidgetMessage {
  constructor(t) {
    super(RoomWidgetSelectOutfitMessage.SELECT_OUTFIT);
    this._outfitId = t;
  }
  static {
    __name(this, "RoomWidgetSelectOutfitMessage");
  }
  static SELECT_OUTFIT = "select_outfit";
};
