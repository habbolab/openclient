var RoomWidgetPetFigureUpdateEvent = class RoomWidgetPetFigureUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(petId, image, bubbles = false, cancelable = false) {
    super(RoomWidgetPetFigureUpdateEvent.PET_FIGURE_UPDATE, bubbles, cancelable);
    this._petId = petId;
    this._image = image;
  }
  static {
    __name(this, "RoomWidgetPetFigureUpdateEvent");
  }
  static PET_FIGURE_UPDATE = "RWPIUE_PET_FIGURE_UPDATE";
  get petId() {
    return this._petId;
  }
  get image() {
    return this._image;
  }
};
