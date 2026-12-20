var RoomWidgetPetCommandMessage = class extends RoomWidgetMessage {
  constructor(type, petId, value = null) {
    super(type);
    this.petId = petId;
    this.value = value;
  }
  static {
    __name(this, "RoomWidgetPetCommandMessage");
  }
  static BREED_TRAIN_COMMAND_ID = 46;
  static PET_COMMAND = "RWPCM_PET_COMMAND";
  static REQUEST_COMMANDS = "RWPCM_REQUEST_PET_COMMANDS";
};
