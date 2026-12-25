var channelCopyFragmentSource = `in vec2 vTextureCoord;

uniform sampler2D uTexture;
uniform sampler2D uSourceTexture;
uniform vec4 uSourceMask;
uniform vec4 uDestMask;

out vec4 finalColor;

vec4 toStraight(vec4 color)
{
    if (color.a > 0.0) {
        color.rgb /= color.a;
    }

    return color;
}

void main(void)
{
    vec4 destination = toStraight(texture(uTexture, vTextureCoord));
    vec4 source = toStraight(texture(uSourceTexture, vTextureCoord));
    float sourceValue = dot(source, uSourceMask);
    vec4 result = destination * (vec4(1.0) - uDestMask) + (uDestMask * sourceValue);

    result.rgb *= result.a;
    finalColor = result;
}
`;
var alphaMaskFragmentSource = `in vec2 vTextureCoord;

uniform sampler2D uTexture;
uniform sampler2D uMaskTexture;

out vec4 finalColor;

void main(void)
{
    vec4 source = texture(uTexture, vTextureCoord);
    float maskAlpha = texture(uMaskTexture, vTextureCoord).a;
    finalColor = source * maskAlpha;
}
`;
var paletteMapFragmentSource = `in vec2 vTextureCoord;

uniform sampler2D uTexture;
uniform sampler2D uRedPaletteTexture;
uniform sampler2D uGreenPaletteTexture;
uniform sampler2D uBluePaletteTexture;
uniform sampler2D uAlphaPaletteTexture;

out vec4 finalColor;

vec4 toStraight(vec4 color)
{
    if (color.a > 0.0) {
        color.rgb /= color.a;
    }

    return color;
}

vec4 samplePalette(sampler2D paletteTexture, float value)
{
    float x = ((value * 255.0) + 0.5) / 256.0;
    return texture(paletteTexture, vec2(x, 0.5));
}

void main(void)
{
    vec4 source = toStraight(texture(uTexture, vTextureCoord));
    vec4 result = samplePalette(uRedPaletteTexture, source.r)
        + samplePalette(uGreenPaletteTexture, source.g)
        + samplePalette(uBluePaletteTexture, source.b)
        + samplePalette(uAlphaPaletteTexture, source.a);

    result = clamp(result, vec4(0.0), vec4(1.0));
    result.rgb *= result.a;
    finalColor = result;
}
`;
var channelCopyWgslSource = `struct GlobalFilterUniforms {
  uInputSize: vec4<f32>,
  uInputPixel: vec4<f32>,
  uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>,
  uGlobalFrame: vec4<f32>,
  uOutputTexture: vec4<f32>,
};

struct ChannelCopyUniforms {
  uSourceMask: vec4<f32>,
  uDestMask: vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;

@group(1) @binding(0) var<uniform> channelCopyUniforms: ChannelCopyUniforms;
@group(1) @binding(1) var uSourceTexture: texture_2d<f32>;

struct VSOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

fn filterVertexPosition(aPosition: vec2<f32>) -> vec4<f32> {
  var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;
  position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;
  return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord(aPosition: vec2<f32>) -> vec2<f32> {
  return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

fn toStraight(color: vec4<f32>) -> vec4<f32> {
  if (color.a > 0.0) {
    return vec4(color.rgb / color.a, color.a);
  }

  return color;
}

@vertex
fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  return VSOutput(filterVertexPosition(aPosition), filterTextureCoord(aPosition));
}

@fragment
fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  var destination = toStraight(textureSample(uTexture, uSampler, uv));
  var source = toStraight(textureSample(uSourceTexture, uSampler, uv));
  let sourceValue = dot(source, channelCopyUniforms.uSourceMask);
  var result = destination * (vec4(1.0) - channelCopyUniforms.uDestMask) + (channelCopyUniforms.uDestMask * sourceValue);

  result.rgb *= result.a;
  return result;
}
`;
var filterVertexWgslSource = `struct GlobalFilterUniforms {
  uInputSize: vec4<f32>,
  uInputPixel: vec4<f32>,
  uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>,
  uGlobalFrame: vec4<f32>,
  uOutputTexture: vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;

@group(1) @binding(0) var uMaskTexture: texture_2d<f32>;

struct VSOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

fn filterVertexPosition(aPosition: vec2<f32>) -> vec4<f32> {
  var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;
  position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;
  return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord(aPosition: vec2<f32>) -> vec2<f32> {
  return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

@vertex
fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  return VSOutput(filterVertexPosition(aPosition), filterTextureCoord(aPosition));
}
`;
var alphaMaskWgslSource =
  filterVertexWgslSource +
  `@fragment
fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let source = textureSample(uTexture, uSampler, uv);
  let maskAlpha = textureSample(uMaskTexture, uSampler, uv).a;
  return source * maskAlpha;
}
`;
var paletteMapWgslSource = `struct GlobalFilterUniforms {
  uInputSize: vec4<f32>,
  uInputPixel: vec4<f32>,
  uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>,
  uGlobalFrame: vec4<f32>,
  uOutputTexture: vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;

@group(1) @binding(0) var uRedPaletteTexture: texture_2d<f32>;
@group(1) @binding(1) var uGreenPaletteTexture: texture_2d<f32>;
@group(1) @binding(2) var uBluePaletteTexture: texture_2d<f32>;
@group(1) @binding(3) var uAlphaPaletteTexture: texture_2d<f32>;

struct VSOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

fn filterVertexPosition(aPosition: vec2<f32>) -> vec4<f32> {
  var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;
  position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;
  return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord(aPosition: vec2<f32>) -> vec2<f32> {
  return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

fn toStraight(color: vec4<f32>) -> vec4<f32> {
  if (color.a > 0.0) {
    return vec4(color.rgb / color.a, color.a);
  }

  return color;
}

fn samplePalette(paletteTexture: texture_2d<f32>, value: f32) -> vec4<f32> {
  let x = ((value * 255.0) + 0.5) / 256.0;
  return textureSample(paletteTexture, uSampler, vec2(x, 0.5));
}

@vertex
fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  return VSOutput(filterVertexPosition(aPosition), filterTextureCoord(aPosition));
}

@fragment
fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let source = toStraight(textureSample(uTexture, uSampler, uv));
  var result = samplePalette(uRedPaletteTexture, source.r)
    + samplePalette(uGreenPaletteTexture, source.g)
    + samplePalette(uBluePaletteTexture, source.b)
    + samplePalette(uAlphaPaletteTexture, source.a);

  result = clamp(result, vec4(0.0), vec4(1.0));
  result.rgb *= result.a;
  return result;
}
`;
var channelCopyGlProgram = GlProgramExport.from({
  vertex: filterVertexSource,
  fragment: channelCopyFragmentSource,
  name: "habbo-channel-copy-filter",
});
var channelCopyGpuProgram = GpuProgram.from({
  vertex: { source: channelCopyWgslSource, entryPoint: "mainVertex" },
  fragment: { source: channelCopyWgslSource, entryPoint: "mainFragment" },
});
var alphaMaskGlProgram = GlProgramExport.from({
  vertex: filterVertexSource,
  fragment: alphaMaskFragmentSource,
  name: "habbo-alpha-mask-filter",
});
var alphaMaskGpuProgram = GpuProgram.from({
  vertex: { source: alphaMaskWgslSource, entryPoint: "mainVertex" },
  fragment: { source: alphaMaskWgslSource, entryPoint: "mainFragment" },
});
var paletteMapGlProgram = GlProgramExport.from({
  vertex: filterVertexSource,
  fragment: paletteMapFragmentSource,
  name: "habbo-palette-map-filter",
});
var paletteMapGpuProgram = GpuProgram.from({
  vertex: { source: paletteMapWgslSource, entryPoint: "mainVertex" },
  fragment: { source: paletteMapWgslSource, entryPoint: "mainFragment" },
});
var identityPaletteCanvases = new Map();
var transparentPaletteCanvas;
var RenderColorMatrixFilter = class extends ColorMatrixFilter {
  static {
    __name(this, "RenderColorMatrixFilter");
  }
  destroy(destroyOptions = false) {
    if (this._destroyed) return;
    this.resources.colorMatrixUniforms.buffer?.destroy();
    super.destroy(destroyOptions);
  }
};
