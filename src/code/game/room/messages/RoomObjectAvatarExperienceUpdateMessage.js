var RoomObjectAvatarExperienceUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(gainedExperience) {
    super();
    this._gainedExperience = gainedExperience;
  }
  static {
    __name(this, "RoomObjectAvatarExperienceUpdateMessage");
  }
  get gainedExperience() {
    return this._gainedExperience;
  }
};
