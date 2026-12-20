function generateArraySyncWGSL(uniform, offset) {
  let { size, align } = wgslAlignSizeData[uniform.data.type];
  let padding = (Math.max(size, align) - size) / 4;
  let dataName = uniform.data.type.indexOf("i32") >= 0 ? "dataInt32" : "data";
  return `
         v = uv.${uniform.data.name};
         ${offset !== 0 ? `offset += ${offset};` : ""}

         arrayOffset = offset;

         t = 0;

         for(var i=0; i < ${uniform.data.size}; i++)
         {
             for(var j = 0; j < ${size / 4}; j++)
             {
                 ${dataName}[arrayOffset++] = v[t++];
             }
             ${padding !== 0 ? `arrayOffset += ${padding};` : ""}
         }
     `;
}
var initGenerateArraySyncWGSL = __esm(() => {
  "use strict";

  initCreateUboElementsWGSL();
  __name(generateArraySyncWGSL, "generateArraySyncWGSL");
});
