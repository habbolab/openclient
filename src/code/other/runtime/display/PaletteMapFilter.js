var PaletteMapFilter = class extends FilterExport {
  static {
    __name(this, "PaletteMapFilter");
  }
  constructor(redPaletteTexture, greenPaletteTexture, bluePaletteTexture, alphaPaletteTexture) {
    super({
      gpuProgram: paletteMapGpuProgram,
      glProgram: paletteMapGlProgram,
      resources: {
        uRedPaletteTexture: redPaletteTexture.source,
        uGreenPaletteTexture: greenPaletteTexture.source,
        uBluePaletteTexture: bluePaletteTexture.source,
        uAlphaPaletteTexture: alphaPaletteTexture.source,
      },
    });
  }
};
var glowFragmentSource = `in vec2 vTextureCoord;
uniform sampler2D uTexture;
uniform sampler2D uSourceTexture;
uniform vec4 uColor;
uniform vec4 uGlow;
uniform float uNormalize;
out vec4 finalColor;
void main(void) {
    if (uNormalize > 0.5) {
        finalColor = clamp(texture(uTexture, vTextureCoord) / max(uGlow.w, 0.000001), 0.0, 1.0);
        return;
    }
    vec4 source = texture(uSourceTexture, vTextureCoord);
    float blurredAlpha = texture(uTexture, vTextureCoord).a;
    bool inner = uGlow.y > 0.5;
    bool knockout = uGlow.z > 0.5;
    float glowAlpha = uColor.a * clamp((inner ? 1.0 - blurredAlpha : blurredAlpha) * uGlow.x, 0.0, 1.0);
    vec4 glow = vec4(uColor.rgb, 1.0) * glowAlpha;
    vec4 result;
    if (inner) {
        result = glow * source.a;
        if (!knockout) result += source * (1.0 - glowAlpha);
    } else {
        result = glow * (1.0 - source.a);
        if (!knockout) result += source;
    }
    finalColor = result * uGlow.w;
}
`;
var glowWgslSource = `struct GlobalFilterUniforms {
  uInputSize: vec4<f32>, uInputPixel: vec4<f32>, uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>, uGlobalFrame: vec4<f32>, uOutputTexture: vec4<f32>,
};
struct GlowUniforms { uColor: vec4<f32>, uGlow: vec4<f32>, uNormalize: f32, };
@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> glowUniforms: GlowUniforms;
@group(1) @binding(1) var uSourceTexture: texture_2d<f32>;
struct VSOutput {
  @builtin(position) position: vec4<f32>, @location(0) uv: vec2<f32>,
};
@vertex fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;
  position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;
  return VSOutput(vec4(position, 0.0, 1.0), aPosition * gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}
@fragment fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let parameters = glowUniforms.uGlow;
  if (glowUniforms.uNormalize > 0.5) {
    return clamp(textureSampleLevel(uTexture, uSampler, uv, 0.0) / max(parameters.w, 0.000001), vec4(0.0), vec4(1.0));
  }
  let source = textureSampleLevel(uSourceTexture, uSampler, uv, 0.0);
  let blurredAlpha = textureSampleLevel(uTexture, uSampler, uv, 0.0).a;
  let inner = parameters.y > 0.5;
  let knockout = parameters.z > 0.5;
  let glowAlpha = glowUniforms.uColor.a * clamp(select(blurredAlpha, 1.0 - blurredAlpha, inner) * parameters.x, 0.0, 1.0);
  let glow = vec4(glowUniforms.uColor.rgb, 1.0) * glowAlpha;
  var result: vec4<f32>;
  if (inner) {
    result = glow * source.a;
    if (!knockout) { result += source * (1.0 - glowAlpha); }
  } else {
    result = glow * (1.0 - source.a);
    if (!knockout) { result += source; }
  }
  return result * parameters.w;
}
`;
