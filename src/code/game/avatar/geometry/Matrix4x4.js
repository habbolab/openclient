var Matrix4x4 = class Matrix4x4 {
  static {
    __name(this, "Matrix4x4");
  }
  static IDENTITY = new Matrix4x4(1, 0, 0, 0, 1, 0, 0, 0, 1);
  _data;
  constructor(
    cell00 = 0,
    cell01 = 0,
    cell02 = 0,
    cell10 = 0,
    cell11 = 0,
    cell12 = 0,
    cell20 = 0,
    cell21 = 0,
    cell22 = 0,
  ) {
    this._data = [cell00, cell01, cell02, cell10, cell11, cell12, cell20, cell21, cell22];
  }
  identity() {
    this._data = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    return this;
  }
  static getXRotationMatrix(degrees) {
    let radians = (degrees * Math.PI) / 180;
    let cos = Math.cos(radians);
    let sin = Math.sin(radians);
    return new Matrix4x4(1, 0, 0, 0, cos, -sin, 0, sin, cos);
  }
  static getYRotationMatrix(degrees) {
    let radians = (degrees * Math.PI) / 180;
    let cos = Math.cos(radians);
    let sin = Math.sin(radians);
    return new Matrix4x4(cos, 0, sin, 0, 1, 0, -sin, 0, cos);
  }
  static getZRotationMatrix(degrees) {
    let radians = (degrees * Math.PI) / 180;
    let cos = Math.cos(radians);
    let sin = Math.sin(radians);
    return new Matrix4x4(cos, -sin, 0, sin, cos, 0, 0, 0, 1);
  }
  vectorMultiplication(vector3D) {
    let resultX = vector3D.x * this._data[0] + vector3D.y * this._data[3] + vector3D.z * this._data[6];
    let resultY = vector3D.x * this._data[1] + vector3D.y * this._data[4] + vector3D.z * this._data[7];
    let resultZ = vector3D.x * this._data[2] + vector3D.y * this._data[5] + vector3D.z * this._data[8];
    return new Vector3D(resultX, resultY, resultZ);
  }
  multiply(matrix4x4) {
    let cell00 =
      this._data[0] * matrix4x4.data[0] + this._data[1] * matrix4x4.data[3] + this._data[2] * matrix4x4.data[6];
    let cell01 =
      this._data[0] * matrix4x4.data[1] + this._data[1] * matrix4x4.data[4] + this._data[2] * matrix4x4.data[7];
    let cell02 =
      this._data[0] * matrix4x4.data[2] + this._data[1] * matrix4x4.data[5] + this._data[2] * matrix4x4.data[8];
    let cell10 =
      this._data[3] * matrix4x4.data[0] + this._data[4] * matrix4x4.data[3] + this._data[5] * matrix4x4.data[6];
    let cell11 =
      this._data[3] * matrix4x4.data[1] + this._data[4] * matrix4x4.data[4] + this._data[5] * matrix4x4.data[7];
    let cell12 =
      this._data[3] * matrix4x4.data[2] + this._data[4] * matrix4x4.data[5] + this._data[5] * matrix4x4.data[8];
    let cell20 =
      this._data[6] * matrix4x4.data[0] + this._data[7] * matrix4x4.data[3] + this._data[8] * matrix4x4.data[6];
    let cell21 =
      this._data[6] * matrix4x4.data[1] + this._data[7] * matrix4x4.data[4] + this._data[8] * matrix4x4.data[7];
    let cell22 =
      this._data[6] * matrix4x4.data[2] + this._data[7] * matrix4x4.data[5] + this._data[8] * matrix4x4.data[8];
    return new Matrix4x4(cell00, cell01, cell02, cell10, cell11, cell12, cell20, cell21, cell22);
  }
  scalarMultiply(scalar) {
    for (let i = 0; i < this._data.length; i++) this._data[i] *= scalar;
  }
  rotateX(degrees) {
    return Matrix4x4.getXRotationMatrix(degrees).multiply(this);
  }
  rotateY(degrees) {
    return Matrix4x4.getYRotationMatrix(degrees).multiply(this);
  }
  rotateZ(degrees) {
    return Matrix4x4.getZRotationMatrix(degrees).multiply(this);
  }
  skew() {}
  transpose() {
    return new Matrix4x4(
      this._data[0],
      this._data[3],
      this._data[6],
      this._data[1],
      this._data[4],
      this._data[7],
      this._data[2],
      this._data[5],
      this._data[8],
    );
  }
  equals(matrix4x4) {
    return this._data.every((value, index) => value === matrix4x4.data[index]);
  }
  get data() {
    return this._data;
  }
};
