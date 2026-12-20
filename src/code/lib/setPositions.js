function setPositions(i, e) {
  let t = i.anchor.x;
  let r = i.anchor.y;
  e[0] = -t * i.width;
  e[1] = -r * i.height;
  e[2] = (1 - t) * i.width;
  e[3] = -r * i.height;
  e[4] = (1 - t) * i.width;
  e[5] = (1 - r) * i.height;
  e[6] = -t * i.width;
  e[7] = (1 - r) * i.height;
}
__name(setPositions, "setPositions");
initMatrix();
function applyMatrix(i, e, t, r) {
  let a = 0;
  let s = i.length / (e || 2);
  let o = r.a;
  let d = r.b;
  let c = r.c;
  let f = r.d;
  let l = r.tx;
  let b = r.ty;
  for (t *= e; a < s;) {
    let _ = i[t];
    let u = i[t + 1];
    i[t] = o * _ + c * u + l;
    i[t + 1] = d * _ + f * u + b;
    t += e;
    a++;
  }
}
__name(applyMatrix, "applyMatrix");
function setUvs(i, e) {
  let texture = i.texture;
  let width = texture.frame.width;
  let height = texture.frame.height;
  let s = 0;
  let o = 0;
  if (i.applyAnchorToTexture) {
    s = i.anchor.x;
    o = i.anchor.y;
  }
  e[0] = e[6] = -s;
  e[2] = e[4] = 1 - s;
  e[1] = e[3] = -o;
  e[5] = e[7] = 1 - o;
  let matrix = i._tileTransform.matrix;
  let shared = Matrix.shared;
  shared.set(
    (matrix.a * width) / i.width,
    (matrix.b * width) / i.height,
    (matrix.c * height) / i.width,
    (matrix.d * height) / i.height,
    matrix.tx / i.width,
    matrix.ty / i.height,
  );
  shared.invert();
  applyMatrix(e, 2, 0, shared);
}
__name(setUvs, "setUvs");
