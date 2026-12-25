var CinematicEffect = class CinematicEffect {
  static {
    __name(this, "CinematicEffect");
  }
  static RED_VIGNETTE = 0;
  static POISON = 1;
  static DIZZY = 2;
  static FLASH = 3;
  static MINT_GLOW = 4;
  static SHOCK = 5;
  static LOW_HEALTH = 6;
  static CLEAR = 8;
  static BLUR = 9;
  static requiresActiveCinematic(effectType) {
    return (
      effectType === CinematicEffect.DIZZY ||
      effectType === CinematicEffect.FLASH ||
      effectType === CinematicEffect.BLUR
    );
  }
  type = 0;
  duration = 0;
  strength = 0;
  shake = false;
  elapsed = 0;
  elapsedSinceRestartMs = 0;
  opacity = 0;
  transition;
};
