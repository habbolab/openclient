var GiveCredits = class GiveCredits extends AbstractModToolTab {
  static {
    __name(this, "GiveCredits");
  }
  static PLAY_SOUNDS = [
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_DUCKET_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
    HabboSoundTypesEnum.SOUND_CREDIT_BALANCE,
  ];
  static PLAY_SOUND_DELAY = 250;
  _originalVolume = 0;
  constructor(newModerationTool, window) {
    super(newModerationTool, window);
    this.plusButton.addEventListener(WindowMouseEvent.CLICK, this.onPlusButtonClick);
    this.minusButton.addEventListener(WindowMouseEvent.CLICK, this.onMinusButtonClick);
    this.donateCoinsButton.addEventListener(WindowMouseEvent.CLICK, this.onDonateCoinsClick);
  }
  onOpen() {
    super.onOpen();
    this.usernameInput.text = this.tool.sessionDataManager.userName;
  }
  onDonateCoinsClick = __name(() => {
    this.amount = 1;
    this.playAllSounds();
    this.donateCoinsButton.disable();
  }, "onDonateCoinsClick");
  playAllSounds() {
    this._originalVolume = this.tool.soundManager.genericVolume;
    if (this._originalVolume < 0.4) {
      this.tool.soundManager.genericVolume = 0.4;
    } else {
      if (this._originalVolume > 0.6) {
        this.tool.soundManager.genericVolume = 0.6;
      }
    }
    for (let i = 0; i < GiveCredits.PLAY_SOUNDS.length; i++)
      setTimeout(() => this.playSound(GiveCredits.PLAY_SOUNDS[i]), i * GiveCredits.PLAY_SOUND_DELAY);
    setTimeout(() => this.halfWay(), (GiveCredits.PLAY_SOUNDS.length * GiveCredits.PLAY_SOUND_DELAY) / 2);
    setTimeout(() => this.soundsFinished(), GiveCredits.PLAY_SOUNDS.length * GiveCredits.PLAY_SOUND_DELAY);
  }
  playSound(soundType) {
    this.tool.soundManager.playSound(soundType);
  }
  halfWay() {
    this.tool.notifications.addItem("${generic.is_this_trax}", NotificationType.SOUND_MACHINE);
  }
  soundsFinished() {
    this.donateCoinsButton.enable();
    this.tool.setToolCompletion(3);
    if (this.tool.soundManager.genericVolume !== this._originalVolume) {
      this.tool.soundManager.genericVolume = this._originalVolume;
    }
  }
  onPlusButtonClick = __name(() => {
    if (this.amount < 99999) {
      this.amount = this.amount + 1;
    }
  }, "onPlusButtonClick");
  onMinusButtonClick = __name(() => {
    if (this.amount > 1) {
      this.amount = this.amount - 1;
    }
  }, "onMinusButtonClick");
  get amount() {
    return Number.parseInt(this.amountCoinsInput.text, 10) || 0;
  }
  set amount(value) {
    this.amountCoinsInput.text = `${value}`;
  }
  get usernameInput() {
    return this.window.findChildByName("give_coins_username_input");
  }
  get amountCoinsInput() {
    return this.window.findChildByName("amount_coins_input");
  }
  get plusButton() {
    return this.window.findChildByName("plus_btn_coins");
  }
  get minusButton() {
    return this.window.findChildByName("minus_btn_coins");
  }
  get donateCoinsButton() {
    return this.window.findChildByName("add_coins_btn");
  }
};
