var ColorType = {
  UNKNOWN: -1,
  GREYSCALE: 0,
  TRUECOLOUR: 2,
  INDEXED_COLOUR: 3,
  GREYSCALE_ALPHA: 4,
  TRUECOLOUR_ALPHA: 6,
};
var CompressionMethod = { UNKNOWN: -1, DEFLATE: 0 };
var FilterMethod = { UNKNOWN: -1, ADAPTIVE: 0 };
var InterlaceMethod = { UNKNOWN: -1, NO_INTERLACE: 0, ADAM7: 1 };
var DisposeOpType = { NONE: 0, BACKGROUND: 1, PREVIOUS: 2 };
var BlendOpType = { SOURCE: 0, OVER: 1 };
