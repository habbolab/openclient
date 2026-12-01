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
  getAnimationId(e) {
    return e.animationId;
  }
  initialize(e) {
    if (!(e instanceof AnimatedPetVisualizationData)) return false;
    this._petVisualizationData = e;
    let t = e.commonAssets?.getAssetByName(AnimatedPetVisualization.EXPERIENCE_BUBBLE_ASSET_NAME);
    if (t != null) {
      this._experienceData = new ExperienceData(t);
    }
    return super.initialize(e);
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
  update(e, t, r, a) {
    super.update(e, t, r, a);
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
    let t = this.object;
    let r = t?.getModel();
    if (t == null || r == null) return false;
    if (r.getUpdateID() !== this._modelUpdateId && this._petVisualizationData != null) {
      let s = r.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
      let o = r.getString(RoomObjectVariableEnum.AVATAR_GESTURE);
      let d = r.getNumber(RoomObjectVariableEnum.AVATAR_POSTURE);
      if (!Number.isNaN(d)) {
        let p = this._petVisualizationData.getPostureCount(this._visualizationScale);
        if (p > 0) {
          s = this._petVisualizationData.getPostureForAnimation(this._visualizationScale, d % p, true) ?? s;
          o = "";
        }
      }
      let c = r.getNumber(RoomObjectVariableEnum.AVATAR_GESTURE);
      if (!Number.isNaN(c)) {
        let p = this._petVisualizationData.getGestureCount(this._visualizationScale);
        if (p > 0) {
          o = this._petVisualizationData.getGestureForAnimation(this._visualizationScale, c % p) ?? o;
        }
      }
      this.validateActions(s, o);
      let f = r.getNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER);
      if (Number.isNaN(f)) {
        f = 1;
      }
      if (f !== this.alphaMultiplier) {
        this.alphaMultiplier = f;
        this._alphaChanged = true;
      }
      this._isSleeping = r.getNumber(RoomObjectVariableEnum.AVATAR_SLEEP) > 0;
      let l = r.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION);
      this._headDirection =
        !Number.isNaN(l) && this._petVisualizationData.isAllowedToTurnHead ? l : (t.getDirection()?.x ?? 0);
      this._experienceTimestamp = r.getNumber(RoomObjectVariableEnum.AVATAR_EXPERIENCE_TIMESTAMP);
      this._experience = r.getNumber(RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE);
      let b = r.getNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX);
      if (b !== this._paletteIndex) {
        this._paletteIndex = b;
        this._paletteName = String(this._paletteIndex);
      }
      this._customLayerIds = r.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS) ?? [];
      this._customPartIds = r.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS) ?? [];
      this._customPaletteIds = r.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS) ?? [];
      let _ = r.getNumber(RoomObjectVariableEnum.PET_IS_RIDING);
      this._isRiding = !Number.isNaN(_) && _ > 0;
      let u = r.getNumber(RoomObjectVariableEnum.PET_COLOR);
      if (!Number.isNaN(u) && u !== this._color) {
        this._color = u;
      }
      this._headOnly = r.getNumber(RoomObjectVariableEnum.PET_HEAD_ONLY) > 0;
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
    for (let a = 0; a < this._animationStates.length; a++) {
      let s = this._animationStates[a];
      if (!(s == null || s.animationOver)) {
        r |= this.updateFramesForAnimation(s, e);
        if (s.animationOver) {
          if (
            FurnitureAnimationData.isTransitionFromAnimation(s.animationId) ||
            FurnitureAnimationData.isTransitionToAnimation(s.animationId)
          ) {
            this.setAnimationForIndex(a, s.animationAfterTransitionId);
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
    for (let r = this._animationStates.length - 1; r >= 0; r--) {
      let a = this._animationStates[r]?.getFrame(t);
      if (a != null) return a.id;
    }
    return super.getFrameNumber(e, t);
  }
  getPostureForAssetFile(e, t) {
    let r = t.split("_");
    let a = r.length;
    for (let d = 0; d < r.length; d++)
      if (r[d] === "64" || r[d] === "32") {
        a = d + 3;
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
    for (let s = this._animationStates.length - 1; s >= 0; s--) a += this._animationStates[s]?.getFrame(r)?.x ?? 0;
    return a;
  }
  getSpriteYOffset(e, t, r) {
    let a = super.getSpriteYOffset(e, t, r);
    for (let s = this._animationStates.length - 1; s >= 0; s--) a += this._animationStates[s]?.getFrame(r)?.y ?? 0;
    return a;
  }
  getAsset(e, t = -1) {
    if (this.assetCollection == null) return null;
    let r = this._customLayerIds.indexOf(t);
    let a = this._paletteName;
    let s = -1;
    if (r > -1) {
      s = this._customPartIds[r] ?? -1;
      let o = this._customPaletteIds[r] ?? -1;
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
    let r = this.getSize(e);
    if (t < this._shadowLayerIndex) {
      if (t >= FurnitureVisualizationData.LAYER_NAMES.length) return "";
      let a = FurnitureVisualizationData.LAYER_NAMES[t] ?? "";
      return r === 1
        ? `${this.type}_icon_${a}`
        : `${this.type}_${r}_${a}_${this.getDirection(e, t)}_${this.getFrameNumber(r, t)}`;
    }
    return `${this.type}_${r}_sd_${this.getDirection(e, t)}_0`;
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
    let r = this.getSprite(this.spriteCount - 1);
    if (r != null) {
      if (this._experienceData.alpha > 0 && this._experienceData.nativeTexture != null) {
        r.asset = null;
        r.nativeTexture = this._experienceData.nativeTexture;
        r.offsetX = -20;
        r.offsetY = -80;
        r.alpha = this._experienceData.alpha;
        r.visible = true;
      } else {
        r.asset = null;
        r.nativeTexture = null;
        r.visible = false;
      }
    }
  }
  validateActions(e, t) {
    if (this._petVisualizationData != null) {
      if (e !== this._validatedPosture) {
        this._validatedPosture = e;
        this.setAnimationForIndex(
          AnimatedPetVisualization.POSTURE_ANIMATION_INDEX,
          this._petVisualizationData.getAnimationForPosture(this._visualizationScale, e),
        );
      }
      if (this._petVisualizationData.getGestureDisabled(this._visualizationScale, e)) {
        t = "";
      }
      if (t !== this._validatedGesture) {
        this._validatedGesture = t;
        this.setAnimationForIndex(
          AnimatedPetVisualization.GESTURE_ANIMATION_INDEX,
          this._petVisualizationData.getAnimationForGesture(this._visualizationScale, t),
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
      let t =
        this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, e) ?? "";
      this._headSprites[e] =
        t === AnimatedPetVisualization.HEAD_SPRITE_TAG || t === AnimatedPetVisualization.HAIR_SPRITE_TAG;
    }
    return this._headSprites[e] ?? false;
  }
  isNonHeadSprite(e) {
    if (this._nonHeadSprites[e] == null)
      if (e < this._shadowLayerIndex) {
        let t =
          this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, e) ?? "";
        this._nonHeadSprites[e] =
          t.length > 0 &&
          t !== AnimatedPetVisualization.HEAD_SPRITE_TAG &&
          t !== AnimatedPetVisualization.HAIR_SPRITE_TAG;
      } else this._nonHeadSprites[e] = true;
    return this._nonHeadSprites[e] ?? false;
  }
  isSaddleSprite(e) {
    if (this._saddleSprites[e] == null) {
      let t =
        this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, e) ?? "";
      this._saddleSprites[e] = t === AnimatedPetVisualization.SADDLE_SPRITE_TAG;
    }
    return this._saddleSprites[e] ?? false;
  }
};
