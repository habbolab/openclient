var AvatarRosterMessageParser = class {
  static {
    __name(this, "AvatarRosterMessageParser");
  }
  avatars = [];
  freeSlotCount = 0;
  lockedSlotCount = 0;
  flush() {
    this.avatars = [];
    this.freeSlotCount = 0;
    this.lockedSlotCount = 0;
    return true;
  }
  parse(wrapper) {
    let avatarCount = wrapper.readInteger();
    if (avatarCount < 0) return false;
    for (let i = 0; i < avatarCount; i++) this.avatars.push(readRosterAvatar(wrapper));
    this.freeSlotCount = wrapper.readInteger();
    wrapper.readInteger();
    this.lockedSlotCount = wrapper.bytesAvailable > 0 ? wrapper.readInteger() : 0;
    return this.freeSlotCount >= 0 && this.lockedSlotCount >= 0;
  }
};
var AvatarCreatedMessageParser = class {
  static {
    __name(this, "AvatarCreatedMessageParser");
  }
  avatar = null;
  requestId = null;
  flush() {
    this.avatar = null;
    this.requestId = null;
    return true;
  }
  parse(wrapper) {
    this.avatar = readRosterAvatar(wrapper);
    this.requestId = wrapper.bytesAvailable > 0 ? wrapper.readInteger() : null;
    return true;
  }
};
var AvatarSwitchResultMessageParser = class {
  static {
    __name(this, "AvatarSwitchResultMessageParser");
  }
  _result = null;
  get result() {
    return this._result;
  }
  flush() {
    this._result = null;
    return true;
  }
  parse(wrapper) {
    this._result = { requestId: wrapper.readInteger(), status: wrapper.readString(), value: wrapper.readString() };
    return true;
  }
};
var AvatarManagementStateMessageParser = class {
  static {
    __name(this, "AvatarManagementStateMessageParser");
  }
  avatarId = "";
  available = false;
  flush() {
    this.avatarId = "";
    this.available = false;
    return true;
  }
  parse(wrapper) {
    this.avatarId = wrapper.readString();
    this.available = wrapper.readBoolean();
    return true;
  }
};
var AvatarManagementStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarManagementStateMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarManagementStateMessageParser);
  }
  getParser() {
    return this.parser;
  }
};
var AvatarRosterMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarRosterMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarRosterMessageParser);
  }
  getParser() {
    return this.parser;
  }
};
var AvatarCreatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarCreatedMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarCreatedMessageParser);
  }
  get requestId() {
    return this.parser instanceof AvatarCreatedMessageParser ? this.parser.requestId : null;
  }
  get avatar() {
    return this.parser instanceof AvatarCreatedMessageParser ? this.parser.avatar : null;
  }
};
var AvatarSwitchResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarSwitchResultMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarSwitchResultMessageParser);
  }
  get result() {
    return this.parser instanceof AvatarSwitchResultMessageParser ? this.parser.result : null;
  }
};
