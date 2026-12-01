var RoomSessionPetCommandsUpdateEvent = class RoomSessionPetCommandsUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(RoomSessionPetCommandsUpdateEvent.PET_COMMANDS, t, o, d);
    this._petId = r;
    this._allCommandIds = a;
    this._enabledPetCommands = s;
  }
  static {
    __name(this, "RoomSessionPetCommandsUpdateEvent");
  }
  static PET_COMMANDS = "RSPIUE_ENABLED_PET_COMMANDS";
  get petId() {
    return this._petId;
  }
  get allCommands() {
    return this._allCommandIds;
  }
  get enabledCommands() {
    return this._enabledPetCommands;
  }
};
