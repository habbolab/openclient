var CinematicEffect = class CinematicEffect {
  static {
    __name(this, "CinematicEffect");
  }
  static _r8222b4fb2b1bee = 0;
  static _r5037ab8b57ec61 = 1;
  static _r961a17e22452af = 2;
  static FLASH = 3;
  static _r94c38b025278c7 = 4;
  static _rd822018db52fe0 = 5;
  static _r81f2708c40da0c = 6;
  static CLEAR = 8;
  static _rda4de93581fcd8 = 9;
  static _r3b5879cf083e71(effectType) {
    return (
      effectType === CinematicEffect._r961a17e22452af ||
      effectType === CinematicEffect.FLASH ||
      effectType === CinematicEffect._rda4de93581fcd8
    );
  }
  type = 0;
  duration = 0;
  strength = 0;
  shake = false;
  elapsed = 0;
  _r237ed42c1a2288 = 0;
  opacity = 0;
  transition;
};
