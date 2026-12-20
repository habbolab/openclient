var RoomSessionPetCommandsUpdateEvent = class RoomSessionPetCommandsUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, petId, allCommandIds, enabledPetCommands, o = false, d = false) {
    super(RoomSessionPetCommandsUpdateEvent.PET_COMMANDS, roomSession, o, d);
    this._petId = petId;
    this._allCommandIds = allCommandIds;
    this._enabledPetCommands = enabledPetCommands;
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
