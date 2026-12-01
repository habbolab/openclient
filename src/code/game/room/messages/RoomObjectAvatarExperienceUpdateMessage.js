var RoomObjectAvatarExperienceUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._gainedExperience = t;
  }
  static {
    __name(this, "RoomObjectAvatarExperienceUpdateMessage");
  }
  get gainedExperience() {
    return this._gainedExperience;
  }
};
