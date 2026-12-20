var RoomWidgetSelectOutfitMessage = class RoomWidgetSelectOutfitMessage extends RoomWidgetMessage {
  constructor(outfitId) {
    super(RoomWidgetSelectOutfitMessage.SELECT_OUTFIT);
    this._outfitId = outfitId;
  }
  static {
    __name(this, "RoomWidgetSelectOutfitMessage");
  }
  static SELECT_OUTFIT = "select_outfit";
};
