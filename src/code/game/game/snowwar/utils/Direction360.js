var Direction360 = class Direction360 {
  static {
    __name(this, "Direction360");
  }
  static N = 0;
  static NE = 45;
  static E = 90;
  static SE = 135;
  static S = 180;
  static SW = 225;
  static W = 270;
  static NW = 315;
  static BASE_VECTOR_COMPONENT_TABLES = [
    [
      0, 4, 8, 13, 17, 22, 26, 31, 35, 40, 44, 48, 53, 57, 61, 66, 70, 74, 79, 83, 87, 91, 95, 100, 104, 108, 112, 116,
      120, 124, 127, 131, 135, 139, 143, 146, 150, 154, 157, 161, 164, 167, 171, 174, 177, 181, 184, 187, 190, 193, 196,
      198, 201, 204, 207, 209, 212, 214, 217, 219, 221, 223, 226, 228, 230, 232, 233, 235, 237, 238, 240, 242, 243, 244,
      246, 247, 248, 249, 250, 251, 252, 252, 253, 254, 254, 255, 255, 255, 255, 255, 256, 255, 255, 255, 255, 255, 254,
      254, 253, 252, 252, 251, 250, 249, 248, 247, 246, 244, 243, 242, 240, 238, 237, 235, 233, 232, 230, 228, 226, 223,
      221, 219, 217, 214, 212, 209, 207, 204, 201, 198, 196, 193, 190, 187, 184, 181, 177, 174, 171, 167, 164, 161, 157,
      154, 150, 146, 143, 139, 135, 131, 127, 124, 120, 116, 112, 108, 104, 100, 95, 91, 87, 83, 79, 74, 70, 66, 61, 57,
      53, 48, 44, 40, 35, 31, 26, 22, 17, 13, 8, 4, 0, -4, -8, -13, -17, -22, -26, -31, -35, -40, -44, -48, -53, -57,
      -61, -66, -70, -74, -79, -83, -87, -91, -95, -100, -104, -108, -112, -116, -120, -124, -128, -131, -135, -139,
      -143, -146, -150, -154, -157, -161, -164, -167, -171, -174, -177, -181, -184, -187, -190, -193, -196, -198, -201,
      -204, -207, -209, -212, -214, -217, -219, -221, -223, -226, -228, -230, -232, -233, -235, -237, -238, -240, -242,
      -243, -244, -246, -247, -248, -249, -250, -251, -252, -252, -253, -254, -254, -255, -255, -255, -255, -255, -256,
      -255, -255, -255, -255, -255, -254, -254, -253, -252, -252, -251, -250, -249, -248, -247, -246, -244, -243, -242,
      -240, -238, -237, -235, -233, -232, -230, -228, -226, -223, -221, -219, -217, -214, -212, -209, -207, -204, -201,
      -198, -196, -193, -190, -187, -184, -181, -177, -174, -171, -167, -164, -161, -157, -154, -150, -146, -143, -139,
      -135, -131, -128, -124, -120, -116, -112, -108, -104, -100, -95, -91, -87, -83, -79, -74, -70, -66, -61, -57, -53,
      -48, -44, -40, -35, -31, -26, -22, -17, -13, -8, -4,
    ],
    [
      -256, -255, -255, -255, -255, -255, -254, -254, -253, -252, -252, -251, -250, -249, -248, -247, -246, -244, -243,
      -242, -240, -238, -237, -235, -233, -232, -230, -228, -226, -223, -221, -219, -217, -214, -212, -209, -207, -204,
      -201, -198, -196, -193, -190, -187, -184, -181, -177, -174, -171, -167, -164, -161, -157, -154, -150, -146, -143,
      -139, -135, -131, -128, -124, -120, -116, -112, -108, -104, -100, -95, -91, -87, -83, -79, -74, -70, -66, -61,
      -57, -53, -48, -44, -40, -35, -31, -26, -22, -17, -13, -8, -4, 0, 4, 8, 13, 17, 22, 26, 31, 35, 40, 44, 48, 53,
      57, 61, 66, 70, 74, 79, 83, 87, 91, 95, 100, 104, 108, 112, 116, 120, 124, 127, 131, 135, 139, 143, 146, 150, 154,
      157, 161, 164, 167, 171, 174, 177, 181, 184, 187, 190, 193, 196, 198, 201, 204, 207, 209, 212, 214, 217, 219, 221,
      223, 226, 228, 230, 232, 233, 235, 237, 238, 240, 242, 243, 244, 246, 247, 248, 249, 250, 251, 252, 252, 253, 254,
      254, 255, 255, 255, 255, 255, 256, 255, 255, 255, 255, 255, 254, 254, 253, 252, 252, 251, 250, 249, 248, 247, 246,
      244, 243, 242, 240, 238, 237, 235, 233, 232, 230, 228, 226, 223, 221, 219, 217, 214, 212, 209, 207, 204, 201, 198,
      196, 193, 190, 187, 184, 181, 177, 174, 171, 167, 164, 161, 157, 154, 150, 146, 143, 139, 135, 131, 128, 124, 120,
      116, 112, 108, 104, 100, 95, 91, 87, 83, 79, 74, 70, 66, 61, 57, 53, 48, 44, 40, 35, 31, 26, 22, 17, 13, 8, 4, 0,
      -4, -8, -13, -17, -22, -26, -31, -35, -40, -44, -48, -53, -57, -61, -66, -70, -74, -79, -83, -87, -91, -95, -100,
      -104, -108, -112, -116, -120, -124, -128, -131, -135, -139, -143, -146, -150, -154, -157, -161, -164, -167, -171,
      -174, -177, -181, -184, -187, -190, -193, -196, -198, -201, -204, -207, -209, -212, -214, -217, -219, -221, -223,
      -226, -228, -230, -232, -233, -235, -237, -238, -240, -242, -243, -244, -246, -247, -248, -249, -250, -251, -252,
      -252, -253, -254, -254, -255, -255, -255, -255, -255,
    ],
  ];
  static componentToAngleArray = [
    0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 8,
    9, 9, 9, 9, 10, 10, 10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15,
    15, 15, 16, 16, 16, 16, 16, 17, 17, 17, 17, 17, 18, 18, 18, 18, 18, 19, 19, 19, 19, 19, 20, 20, 20, 20, 20, 21, 21,
    21, 21, 21, 22, 22, 22, 22, 22, 23, 23, 23, 23, 23, 24, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26, 26, 26, 26,
    26, 27, 27, 27, 27, 27, 28, 28, 28, 28, 28, 28, 29, 29, 29, 29, 29, 29, 30, 30, 30, 30, 30, 30, 31, 31, 31, 31, 31,
    31, 32, 32, 32, 32, 32, 32, 33, 33, 33, 33, 33, 33, 34, 34, 34, 34, 34, 34, 34, 35, 35, 35, 35, 35, 35, 36, 36, 36,
    36, 36, 36, 36, 37, 37, 37, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40,
    40, 40, 40, 40, 41, 41, 41, 41, 41, 41, 41, 41, 42, 42, 42, 42, 42, 42, 42, 42, 43, 43, 43, 43, 43, 43, 43, 43, 44,
    44, 44, 44, 44, 44, 44, 44, 44, 45, 45, 45, 45, 45,
  ];
  _currentDirectionValue = 0;
  _disposed = false;
  constructor(currentDirectionValue) {
    this._currentDirectionValue = currentDirectionValue;
  }
  dispose() {
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  intValue() {
    return this._currentDirectionValue;
  }
  setIntValue(value) {
    this._currentDirectionValue = Direction360.validateDirection360Value(value);
  }
  rotateDirection(degrees) {
    this._currentDirectionValue = Direction360.validateDirection360Value(this._currentDirectionValue + degrees);
  }
  toString() {
    return `[${this._currentDirectionValue}]`;
  }
  direction8Value() {
    return Direction360.direction360ValueToDirection8(this._currentDirectionValue);
  }
  static direction360ValueToDirection8(direction360Value) {
    return Direction8.getDirection8(
      Direction8.validateDirection8Value(
        JavaMathUtil.javaDiv(Direction360.validateDirection360Value(direction360Value - 22) / 45) + 1,
      ),
    );
  }
  static direction8ToDirection360Value(direction8) {
    switch (direction8.intValue()) {
      case 0:
        return Direction360.N;
      case 1:
        return Direction360.NE;
      case 2:
        return Direction360.E;
      case 3:
        return Direction360.SE;
      case 4:
        return Direction360.S;
      case 5:
        return Direction360.SW;
      case 6:
        return Direction360.W;
      case 7:
        return Direction360.NW;
      default:
        return -1;
    }
  }
  getBaseVectorXComponent() {
    return Direction360.BASE_VECTOR_COMPONENT_TABLES[0][this._currentDirectionValue];
  }
  getBaseVectorYComponent() {
    return Direction360.BASE_VECTOR_COMPONENT_TABLES[1][this._currentDirectionValue];
  }
  static getBaseVectorXComponent(direction360Value) {
    return Direction360.BASE_VECTOR_COMPONENT_TABLES[0][Direction360.validateDirection360Value(direction360Value)];
  }
  static getBaseVectorYComponent(direction360Value) {
    return Direction360.BASE_VECTOR_COMPONENT_TABLES[1][Direction360.validateDirection360Value(direction360Value)];
  }
  static getAngleFromComponents(xComponent, yComponent) {
    let ratioIndex;
    return Direction360.absoluteValue(xComponent) <= Direction360.absoluteValue(yComponent)
      ? (yComponent === 0 && (yComponent = 1),
        (xComponent *= 256),
        (ratioIndex = JavaMathUtil.javaDiv(xComponent / yComponent)),
        ratioIndex < 0 && (ratioIndex = -ratioIndex),
        ratioIndex > 255 && (ratioIndex = 255),
        yComponent < 0
          ? xComponent > 0
            ? Direction360.componentToAngleArray[ratioIndex]
            : 360 - Direction360.componentToAngleArray[ratioIndex]
          : xComponent > 0
            ? 180 - Direction360.componentToAngleArray[ratioIndex]
            : 180 + Direction360.componentToAngleArray[ratioIndex])
      : (xComponent === 0 && (xComponent = 1),
        (yComponent *= 256),
        (ratioIndex = JavaMathUtil.javaDiv(yComponent / xComponent)),
        ratioIndex < 0 && (ratioIndex = -ratioIndex),
        ratioIndex > 255 && (ratioIndex = 255),
        yComponent < 0
          ? xComponent > 0
            ? 90 - Direction360.componentToAngleArray[ratioIndex]
            : 270 + Direction360.componentToAngleArray[ratioIndex]
          : xComponent > 0
            ? 90 + Direction360.componentToAngleArray[ratioIndex]
            : 270 - Direction360.componentToAngleArray[ratioIndex]);
  }
  static absoluteValue(value) {
    return value < 0 ? -value : value;
  }
  static validateDirection360Value(direction360Value) {
    if (direction360Value > 359) {
      direction360Value %= 360;
    } else {
      if (direction360Value < 0) {
        direction360Value = 360 + (direction360Value % 360);
      }
    }
    return direction360Value;
  }
};
