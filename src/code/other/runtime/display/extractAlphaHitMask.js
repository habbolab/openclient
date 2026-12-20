var alphaPackShaderSource = `
struct GlobalFilterUniforms {
  uInputSize: vec4<f32>,
  uInputPixel: vec4<f32>,
  uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>,
  uGlobalFrame: vec4<f32>,
  uOutputTexture: vec4<f32>,
};
@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

struct AlphaPackUniforms { uPackedWidth: f32, };
@group(1) @binding(0) var<uniform> alphaPackUniforms: AlphaPackUniforms;
@group(1) @binding(1) var uPlaneTexture: texture_2d<f32>;

struct VSOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};
@vertex
fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;
  position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;
  return VSOutput(vec4(position, 0.0, 1.0), aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw));
}
@fragment
fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let outputPixel = vec2<u32>(floor(uv * gfu.uInputSize.xy));
  let firstPixel = (outputPixel.x + outputPixel.y * u32(alphaPackUniforms.uPackedWidth)) * 24u;
  let size = textureDimensions(uPlaneTexture);
  let pixelCount = size.x * size.y;
  var packed = vec3<u32>(0u);
  for (var bit = 0u; bit < 24u; bit++) {
    let index = firstPixel + bit;
    if (index < pixelCount) {
      let alpha = textureLoad(uPlaneTexture, vec2<i32>(i32(index % size.x), i32(index / size.x)), 0).a;
      if (alpha >= 128.0 / 255.0) {
        let channel = bit / 8u;
        packed[channel] = packed[channel] | (1u << (bit % 8u));
      }
    }
  }
  // Opaque RGB transports 24 exact hit bits without alpha conversion changing them.
  return vec4(vec3<f32>(packed) / 255.0, 1.0);
}
`;
function extractAlphaHitMask(i, e) {
  let pixelWidth = e.source.pixelWidth;
  let pixelHeight = e.source.pixelHeight;
  if (
    e.rotate !== 0 ||
    e.trim != null ||
    e.frame.x !== 0 ||
    e.frame.y !== 0 ||
    pixelWidth !== e.width ||
    pixelHeight !== e.height
  )
    return null;
  let a = pixelWidth * pixelHeight;
  let s = Math.min(pixelWidth, Math.ceil(a / 24));
  let o = Math.ceil(Math.ceil(a / 24) / s);
  let uniformGroupExport = new UniformGroupExport({ uPackedWidth: { value: s, type: "f32" } });
  let filterExport = new FilterExport({
    gpuProgram: GpuProgram.from({
      vertex: { source: alphaPackShaderSource, entryPoint: "mainVertex" },
      fragment: { source: alphaPackShaderSource, entryPoint: "mainFragment" },
      name: "habbo-room-plane-alpha-pack",
    }),
    resources: { alphaPackUniforms: uniformGroupExport, uPlaneTexture: e.source },
    resolution: 1,
    antialias: false,
    blendMode: "none",
  });
  let sprite = new Sprite(Texture.WHITE);
  sprite.width = s;
  sprite.height = o;
  sprite.filters = [filterExport];
  let l = RenderTexture.create({ width: s, height: o, resolution: 1, antialias: false });
  let b = null;
  try {
    i.render({ container: sprite, target: l, clear: true });
    let _ = extractRendererCanvas(i, { target: l, resolution: 1, antialias: false, clearColor: "#00000000" });
    b = copyAndReleaseCanvas(_);
    let context = b?.getContext("2d");
    if (context == null || !("getImageData" in context)) return null;
    let data = context.getImageData(0, 0, s, o).data;
    let uint32Array = new Uint32Array(Math.ceil(a / 32));
    for (let i = 0; i < Math.ceil(a / 8); i++) {
      let w = Math.floor(i / 3) * 4 + (i % 3);
      uint32Array[i >>> 2] |= data[w] << ((i % 4) * 8);
    }
    return uint32Array;
  } finally {
    if (b != null) {
      b.width = 0;
      b.height = 0;
    }
    sprite.filters = null;
    sprite.destroy();
    filterExport.destroy();
    uniformGroupExport.buffer?.destroy();
    l.destroy(true);
  }
}
__name(extractAlphaHitMask, "extractAlphaHitMask");
