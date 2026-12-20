var ___i = { ADVANCED: "advanced", NORMAL: "normal" };
initGlUboSystem();
initGlShaderSystem();
initGlUniformGroupSystem();
initGpuUboSystem();
initUboSystem();
initAbstractRenderer();
initBuffer();
initBufferUsage();
initGeometry();
initGetAttributeInfoFromFormat();
initViewableBuffer();
function createIndicesForQuads(i, e = null) {
  let t = i * 6;
  if (t > 65535) {
    if (!e) {
      e = new Uint32Array(t);
    }
  } else {
    if (!e) {
      e = new Uint16Array(t);
    }
  }
  if (e.length !== t) throw new Error(`Out buffer length is incorrect, got ${e.length} and expected ${t}`);
  for (let r = 0, a = 0; r < t; r += 6, a += 4) {
    e[r + 0] = a + 0;
    e[r + 1] = a + 1;
    e[r + 2] = a + 2;
    e[r + 3] = a + 0;
    e[r + 4] = a + 2;
    e[r + 5] = a + 3;
  }
  return e;
}
__name(createIndicesForQuads, "createIndicesForQuads");
initGetAttributeInfoFromFormat();
function generateParticleUpdateFunction(i) {
  return { dynamicUpdate: generateUpdateFunction(i, true), staticUpdate: generateUpdateFunction(i, false) };
}
__name(generateParticleUpdateFunction, "generateParticleUpdateFunction");
function generateUpdateFunction(i, e) {
  let t = [];
  t.push(`

        var index = 0;

        for (let i = 0; i < ps.length; ++i)
        {
            const p = ps[i];

            `);
  let r = 0;
  for (let s in i) {
    let o = i[s];
    if (e !== o.dynamic) continue;
    t.push(`offset = index + ${r}`);
    t.push(o.code);
    let attributeInfoFromFormat = getAttributeInfoFromFormat(o.format);
    r += attributeInfoFromFormat.stride / 4;
  }
  t.push(`
            index += stride * 4;
        }
    `);
  t.unshift(`
        var stride = ${r};
    `);
  let a = t.join(`
`);
  return new Function("ps", "f32v", "u32v", a);
}
__name(generateUpdateFunction, "generateUpdateFunction");
