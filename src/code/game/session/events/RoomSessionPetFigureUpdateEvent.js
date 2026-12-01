var RoomSessionPetFigureUpdateEvent = class RoomSessionPetFigureUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomSessionPetFigureUpdateEvent.PET_FIGURE_UPDATE, t, s, o);
    this._petId = r;
    this._figure = a;
  }
  static {
    __name(this, "RoomSessionPetFigureUpdateEvent");
  }
  static PET_FIGURE_UPDATE = "RSPFUE_PET_FIGURE_UPDATE";
  get petId() {
    return this._petId;
  }
  get figure() {
    return this._figure;
  }
};
