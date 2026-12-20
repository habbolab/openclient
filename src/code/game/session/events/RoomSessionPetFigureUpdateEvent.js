var RoomSessionPetFigureUpdateEvent = class RoomSessionPetFigureUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, petId, figure, s = false, o = false) {
    super(RoomSessionPetFigureUpdateEvent.PET_FIGURE_UPDATE, roomSession, s, o);
    this._petId = petId;
    this._figure = figure;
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
