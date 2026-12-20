var AnimatedPetVisualization = class AnimatedPetVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "AnimatedPetVisualization");
  }
  static HEAD_SPRITE_TAG = "head";
  static SADDLE_SPRITE_TAG = "saddle";
  static HAIR_SPRITE_TAG = "hair";
  static ADDITIONAL_SPRITE_COUNT = 1;
  static EXPERIENCE_BUBBLE_VISIBLE_IN_MS = 1e3;
  static EXPERIENCE_BUBBLE_ASSET_NAME = "pet_experience_bubble_png";
  static POSTURE_ANIMATION_INDEX = 0;
  static GESTURE_ANIMATION_INDEX = 1;
  static ANIMATION_INDEX_COUNT = 2;
  _validatedPosture = "";
  _validatedGesture = "";
  _isSleeping = false;
  _headDirection = 0;
  _experienceData = null;
  _experienceTimestamp = 0;
  _experience = 0;
  _petVisualizationData = null;
  _paletteName = "";
  _paletteIndex = -1;
  _customLayerIds = [];
  _customPartIds = [];
  _customPaletteIds = [];
  _color = 16777215;
  _headOnly = false;
  _isRiding = false;
  _animationStates = [];
  _animationOver = false;
  _headSprites = [];
  _nonHeadSprites = [];
  _saddleSprites = [];
  _previousAnimationDirection = -1;
  constructor() {
    for (super(); this._animationStates.length < AnimatedPetVisualization.ANIMATION_INDEX_COUNT;)
      this._animationStates.push(new AnimationStateData());
  }
  dispose() {
    super.dispose();
    for (let e of this._animationStates) e.dispose();
    this._experienceData?.dispose();
    this._experienceData = null;
    this._petVisualizationData = null;
  }
  getAnimationId(animationStateData) {
    return animationStateData.animationId;
  }
  initialize(petVisualizationData) {
    if (!(petVisualizationData instanceof AnimatedPetVisualizationData)) return false;
    this._petVisualizationData = petVisualizationData;
    let assetByName = petVisualizationData.commonAssets?.getAssetByName(
      AnimatedPetVisualization.EXPERIENCE_BUBBLE_ASSET_NAME,
    );
    if (assetByName != null) {
      this._experienceData = new ExperienceData(assetByName);
    }
    return super.initialize(petVisualizationData);
  }
  set direction(e) {
    if (super.direction !== e) {
      super.direction = e;
      this.resetAnimation = true;
    }
  }
  get direction() {
    return super.direction;
  }
  update(roomGeometry, t, r, a) {
    super.update(roomGeometry, t, r, a);
    this.updateExperienceBubble(t);
  }
  updateAnimation(e) {
    let t = this.object?.getDirection()?.x ?? 0;
    if (t !== this._previousAnimationDirection) {
      this._previousAnimationDirection = t;
      this.resetAllAnimationFrames();
    }
    return super.updateAnimation(e);
  }
  updateModel(e) {
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null) return false;
    if (model.getUpdateID() !== this._modelUpdateId && this._petVisualizationData != null) {
      let s = model.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
      let o = model.getString(RoomObjectVariableEnum.AVATAR_GESTURE);
      let number = model.getNumber(RoomObjectVariableEnum.AVATAR_POSTURE);
      if (!Number.isNaN(number)) {
        let postureCount = this._petVisualizationData.getPostureCount(this._visualizationScale);
        if (postureCount > 0) {
          s =
            this._petVisualizationData.getPostureForAnimation(this._visualizationScale, number % postureCount, true) ??
            s;
          o = "";
        }
      }
      let number2 = model.getNumber(RoomObjectVariableEnum.AVATAR_GESTURE);
      if (!Number.isNaN(number2)) {
        let gestureCount = this._petVisualizationData.getGestureCount(this._visualizationScale);
        if (gestureCount > 0) {
          o = this._petVisualizationData.getGestureForAnimation(this._visualizationScale, number2 % gestureCount) ?? o;
        }
      }
      this.validateActions(s, o);
      let f = model.getNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER);
      if (Number.isNaN(f)) {
        f = 1;
      }
      if (f !== this.alphaMultiplier) {
        this.alphaMultiplier = f;
        this._alphaChanged = true;
      }
      this._isSleeping = model.getNumber(RoomObjectVariableEnum.AVATAR_SLEEP) > 0;
      let number3 = model.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION);
      this._headDirection =
        !Number.isNaN(number3) && this._petVisualizationData.isAllowedToTurnHead
          ? number3
          : (object.getDirection()?.x ?? 0);
      this._experienceTimestamp = model.getNumber(RoomObjectVariableEnum.AVATAR_EXPERIENCE_TIMESTAMP);
      this._experience = model.getNumber(RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE);
      let b = model.getNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX);
      if (b !== this._paletteIndex) {
        this._paletteIndex = b;
        this._paletteName = String(this._paletteIndex);
      }
      this._customLayerIds = model.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS) ?? [];
      this._customPartIds = model.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS) ?? [];
      this._customPaletteIds = model.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS) ?? [];
      let _ = model.getNumber(RoomObjectVariableEnum.PET_IS_RIDING);
      this._isRiding = !Number.isNaN(_) && _ > 0;
      let u = model.getNumber(RoomObjectVariableEnum.PET_COLOR);
      if (!Number.isNaN(u) && u !== this._color) {
        this._color = u;
      }
      this._headOnly = model.getNumber(RoomObjectVariableEnum.PET_HEAD_ONLY) > 0;
    }
    return super.updateModel(e);
  }
  updateLayerCount(e, t) {
    super.updateLayerCount(e, t);
    this._headSprites = [];
    this._nonHeadSprites = [];
    this._saddleSprites = [];
  }
  getAdditionalSpriteCount(e) {
    return super.getAdditionalSpriteCount(e) + AnimatedPetVisualization.ADDITIONAL_SPRITE_COUNT;
  }
  setAnimation(e) {}
  resetAllAnimationFrames() {
    this._animationOver = false;
    for (let e of this._animationStates) e.setLayerCount(this.animatedLayerCount);
  }
  updateAnimations(e) {
    if (this._animationOver) return 0;
    let t = true;
    let r = 0;
    for (let i = 0; i < this._animationStates.length; i++) {
      let s = this._animationStates[i];
      if (!(s == null || s.animationOver)) {
        r |= this.updateFramesForAnimation(s, e);
        if (s.animationOver) {
          if (
            FurnitureAnimationData.isTransitionFromAnimation(s.animationId) ||
            FurnitureAnimationData.isTransitionToAnimation(s.animationId)
          ) {
            this.setAnimationForIndex(i, s.animationAfterTransitionId);
            t = false;
          }
        } else {
          t = false;
        }
      }
    }
    this._animationOver = t;
    return r;
  }
  getFrameNumber(e, t) {
    for (let i = this._animationStates.length - 1; i >= 0; i--) {
      let frame = this._animationStates[i]?.getFrame(t);
      if (frame != null) return frame.id;
    }
    return super.getFrameNumber(e, t);
  }
  getPostureForAssetFile(e, t) {
    let r = t.split("_");
    let a = r.length;
    for (let i = 0; i < r.length; i++)
      if (r[i] === "64" || r[i] === "32") {
        a = i + 3;
        break;
      }
    if (a >= r.length || this._petVisualizationData == null) return null;
    let s = (r[a] ?? "").split("@")[0] ?? "";
    let o = Number.parseInt(s, 10) / 100;
    return (
      this._petVisualizationData.getPostureForAnimation(e, o, false) ??
      this._petVisualizationData.getGestureForAnimationId(e, o)
    );
  }
  getSpriteXOffset(e, t, r) {
    let a = super.getSpriteXOffset(e, t, r);
    for (let i = this._animationStates.length - 1; i >= 0; i--) a += this._animationStates[i]?.getFrame(r)?.x ?? 0;
    return a;
  }
  getSpriteYOffset(e, t, r) {
    let a = super.getSpriteYOffset(e, t, r);
    for (let i = this._animationStates.length - 1; i >= 0; i--) a += this._animationStates[i]?.getFrame(r)?.y ?? 0;
    return a;
  }
  getAsset(e, customLayerId = -1) {
    if (this.assetCollection == null) return null;
    let index = this._customLayerIds.indexOf(customLayerId);
    let a = this._paletteName;
    let s = -1;
    if (index > -1) {
      s = this._customPartIds[index] ?? -1;
      let o = this._customPaletteIds[index] ?? -1;
      a = o > -1 ? String(o) : this._paletteName;
    }
    if (s > -1) {
      e += `_${s}`;
    }
    return this.assetCollection.getAssetWithPalette(e, a);
  }
  getSpriteZOffset(e, t, r) {
    return this._petVisualizationData?.getZOffset(e, this.getDirection(e, r), r) ?? LayerData.DEFAULT_Z_OFFSET;
  }
  getSpriteAssetName(e, t) {
    if (
      (this._headOnly && this.isNonHeadSprite(t)) ||
      (this._isRiding && this.isSaddleSprite(t)) ||
      t > this._shadowLayerIndex
    )
      return "";
    let size = this.getSize(e);
    if (t < this._shadowLayerIndex) {
      if (t >= FurnitureVisualizationData.LAYER_NAMES.length) return "";
      let a = FurnitureVisualizationData.LAYER_NAMES[t] ?? "";
      return size === 1
        ? `${this.type}_icon_${a}`
        : `${this.type}_${size}_${a}_${this.getDirection(e, t)}_${this.getFrameNumber(size, t)}`;
    }
    return `${this.type}_${size}_sd_${this.getDirection(e, t)}_0`;
  }
  getSpriteColor(e, t, r) {
    return t < this._shadowLayerIndex ? this._color : 16777215;
  }
  updateExperienceBubble(e) {
    if (this._experienceData == null || ((this._experienceData.alpha = 0), this._experienceTimestamp <= 0)) return;
    let t = e - this._experienceTimestamp;
    if (t < AnimatedPetVisualization.EXPERIENCE_BUBBLE_VISIBLE_IN_MS) {
      this._experienceData.alpha = Math.trunc(
        Math.sin((t / AnimatedPetVisualization.EXPERIENCE_BUBBLE_VISIBLE_IN_MS) * Math.PI) * 255,
      );
      this._experienceData.setExperience(this._experience);
    } else {
      this._experienceTimestamp = 0;
    }
    let sprite = this.getSprite(this.spriteCount - 1);
    if (sprite != null) {
      if (this._experienceData.alpha > 0 && this._experienceData.nativeTexture != null) {
        sprite.asset = null;
        sprite.nativeTexture = this._experienceData.nativeTexture;
        sprite.offsetX = -20;
        sprite.offsetY = -80;
        sprite.alpha = this._experienceData.alpha;
        sprite.visible = true;
      } else {
        sprite.asset = null;
        sprite.nativeTexture = null;
        sprite.visible = false;
      }
    }
  }
  validateActions(validatedPosture, validatedGesture) {
    if (this._petVisualizationData != null) {
      if (validatedPosture !== this._validatedPosture) {
        this._validatedPosture = validatedPosture;
        this.setAnimationForIndex(
          AnimatedPetVisualization.POSTURE_ANIMATION_INDEX,
          this._petVisualizationData.getAnimationForPosture(this._visualizationScale, validatedPosture),
        );
      }
      if (this._petVisualizationData.getGestureDisabled(this._visualizationScale, validatedPosture)) {
        validatedGesture = "";
      }
      if (validatedGesture !== this._validatedGesture) {
        this._validatedGesture = validatedGesture;
        this.setAnimationForIndex(
          AnimatedPetVisualization.GESTURE_ANIMATION_INDEX,
          this._petVisualizationData.getAnimationForGesture(this._visualizationScale, validatedGesture),
        );
      }
    }
  }
  setAnimationForIndex(e, t) {
    let r = this._animationStates[e];
    if (r != null && this.setSubAnimation(r, t)) {
      this._animationOver = false;
    }
  }
  getDirection(e, t) {
    return this.isHeadSprite(t)
      ? (this._petVisualizationData?.getDirectionValue(e, this._headDirection) ?? this.direction)
      : this.direction;
  }
  isHeadSprite(e) {
    if (this._headSprites[e] == null) {
      let tag =
        this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, e) ?? "";
      this._headSprites[e] =
        tag === AnimatedPetVisualization.HEAD_SPRITE_TAG || tag === AnimatedPetVisualization.HAIR_SPRITE_TAG;
    }
    return this._headSprites[e] ?? false;
  }
  isNonHeadSprite(e) {
    if (this._nonHeadSprites[e] == null)
      if (e < this._shadowLayerIndex) {
        let tag =
          this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, e) ?? "";
        this._nonHeadSprites[e] =
          tag.length > 0 &&
          tag !== AnimatedPetVisualization.HEAD_SPRITE_TAG &&
          tag !== AnimatedPetVisualization.HAIR_SPRITE_TAG;
      } else this._nonHeadSprites[e] = true;
    return this._nonHeadSprites[e] ?? false;
  }
  isSaddleSprite(e) {
    if (this._saddleSprites[e] == null) {
      let tag =
        this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, e) ?? "";
      this._saddleSprites[e] = tag === AnimatedPetVisualization.SADDLE_SPRITE_TAG;
    }
    return this._saddleSprites[e] ?? false;
  }
};
