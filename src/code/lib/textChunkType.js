var textChunkType = "tEXt";
var nullSeparator = 0;
var latin1Decoder = new TextDecoder("latin1");
function validateKeyword(keyword) {
  validateLatin1(keyword);
  if (keyword.length === 0 || keyword.length > 79) throw new Error("keyword length must be between 1 and 79");
}
__name(validateKeyword, "validateKeyword");
