var RandomAvatarCloudsAnimation = class extends FlashSprite {
  static {
    __name(this, "RandomAvatarCloudsAnimation");
  }
  _leftFrames = [
    createOnboardingBitmap("c2_1_png"),
    createOnboardingBitmap("c2_2_png"),
    createOnboardingBitmap("c2_3_png"),
    createOnboardingBitmap("c2_4_png"),
  ];
  _rightFrames = [
    createOnboardingBitmap("c1_1_png"),
    createOnboardingBitmap("c1_2_png"),
    createOnboardingBitmap("c1_3_png"),
    createOnboardingBitmap("c1_4_png"),
  ];
  _downFrames = [
    createOnboardingBitmap("c3_1_png"),
    createOnboardingBitmap("c3_2_png"),
    createOnboardingBitmap("c3_3_png"),
    createOnboardingBitmap("c3_4_png"),
  ];
  _altFrames = [
    createOnboardingBitmap("c4_1_png"),
    createOnboardingBitmap("c4_2_png"),
    createOnboardingBitmap("c4_3_png"),
    createOnboardingBitmap("c4_4_png"),
  ];
  _cloudAnimationTimer = null;
  _animationCounter = 0;
  _animationFrame = 0;
  _leftCloud = null;
  _rightCloud = null;
  _bottomCloud = null;
  _verticalSpeedOptions = [-9, -8, -5, -3, 3, 5, 8, 9];
  _verticalSpeed = 0;
  constructor() {
    super();
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  startAnimation() {
    this.resetAnimation();
    if (this._cloudAnimationTimer == null) {
      this._cloudAnimationTimer = new Timer(80, 9);
      this._cloudAnimationTimer.addEventListener(TimerEvent.TIMER, this.onAnimateTimer);
    }
    this._cloudAnimationTimer.reset();
    let speedIndex = Math.round(Math.random() * (this._verticalSpeedOptions.length - 1));
    this._verticalSpeed = this._verticalSpeedOptions[speedIndex] ?? 0;
    this._cloudAnimationTimer.start();
  }
  resetAnimation() {
    if (!(this._bottomCloud == null || this._leftCloud == null || this._rightCloud == null)) {
      this._animationCounter = 0;
      this._animationFrame = 0;
      this.setCloudFrame(this._bottomCloud, this._downFrames[0]);
      this.setCloudFrame(this._leftCloud, this._leftFrames[0]);
      this.setCloudFrame(this._rightCloud, this._rightFrames[0]);
      this._bottomCloud.x = 75;
      this._bottomCloud.y = 140;
      this._leftCloud.x = 30;
      this._leftCloud.y = 115;
      this._rightCloud.x = 85;
      this._rightCloud.y = 110;
      this._bottomCloud.visible = true;
      this._leftCloud.visible = true;
      this._rightCloud.visible = true;
    }
  }
  setCloudFrame(cloud, frame) {
    if (cloud.numChildren > 0) {
      if (cloud.getChildAt(0) === frame) return;
      cloud.removeChildAt(0);
    }
    cloud.addChild(frame);
  }
  onAddedToStage = __name((event) => {
    if (this._bottomCloud == null) {
      this._bottomCloud = new FlashSprite();
      this._leftCloud = new FlashSprite();
      this._rightCloud = new FlashSprite();
      this.addChild(this._bottomCloud);
      this.addChild(this._leftCloud);
      this.addChild(this._rightCloud);
    }
    this.resetAnimation();
  }, "onAddedToStage");
  handleRemovedFromStage = __name((event) => {
    this._cloudAnimationTimer?.reset();
    this.visible = false;
  }, "handleRemovedFromStage");
  onAnimateTimer = __name((event) => {
    if (
      this._cloudAnimationTimer == null ||
      this._bottomCloud == null ||
      this._leftCloud == null ||
      this._rightCloud == null
    )
      return;
    this._animationCounter++;
    if (this._animationCounter > 2 && this._animationCounter < 5) this._animationFrame = 1;
    else if (this._animationCounter > 4 && this._animationCounter < 7) this._animationFrame = 2;
    else if (this._animationCounter > 6 && this._animationCounter < 9) this._animationFrame = 3;
    else if (this._animationCounter >= 9) {
      this._bottomCloud.visible = false;
      this._leftCloud.visible = false;
      this._rightCloud.visible = false;
      return;
    }
    let swapFrames = Math.round(Math.random() * 10) % 2 !== 0;
    let bottomFrames = swapFrames ? this._downFrames : this._altFrames;
    let rightFrames = swapFrames ? this._altFrames : this._rightFrames;
    this.setCloudFrame(this._bottomCloud, bottomFrames[this._animationFrame]);
    this.setCloudFrame(this._leftCloud, this._leftFrames[this._animationFrame]);
    this.setCloudFrame(this._rightCloud, rightFrames[this._animationFrame]);
    this._rightCloud.x += 10 + Math.random() * 5;
    this._rightCloud.y -= this._verticalSpeed;
    this._leftCloud.x -= 10 + Math.random() * 5;
    this._leftCloud.y -= this._verticalSpeed;
    this._bottomCloud.y += this._verticalSpeed * 1.3;
  }, "onAnimateTimer");
};
