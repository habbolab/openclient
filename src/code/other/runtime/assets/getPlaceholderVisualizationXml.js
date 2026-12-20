function getPlaceholderVisualizationXml(placeholderType) {
  switch (placeholderType) {
    case "place_holder":
      return withXmlDeclaration(`<visualizationData type="place_holder">
<graphics>
   <visualization size="32" layerCount="1" angle="45">
      <directions>
         <direction id="0" />
      </directions>
   </visualization>

   <visualization size="64" layerCount="1" angle="45">
      <directions>
         <direction id="0" />
      </directions>
   </visualization>

   <visualization size="1" layerCount="1" angle="360">
      <directions>
         <direction id="0" />
      </directions>
   </visualization>
</graphics>
</visualizationData>`);
    case "wall_place_holder":
      return withXmlDeclaration(`<visualizationData type="wall_place_holder">
<graphics>
   <visualization size="32" layerCount="1" angle="45">
      <layers>
         <layer id="0" z="-1500" />
      </layers>
      <directions>
         <direction id="2" />
         <direction id="4" />
      </directions>
   </visualization>

   <visualization size="64" layerCount="1" angle="45">
      <layers>
         <layer id="0" z="-1500" />
      </layers>
      <directions>
         <direction id="2" />
         <direction id="4" />
      </directions>
   </visualization>

   <visualization size="1" layerCount="1" angle="360">
      <directions>
         <direction id="0" />
      </directions>
   </visualization>
</graphics>
</visualizationData>`);
    case "pet_place_holder":
      return withXmlDeclaration(`<visualizationData type="pet_place_holder">
<graphics>
   <visualization size="1" layerCount="1" angle="360">
      <animations>
         <animation id="1">
            <animationLayer id="0" />
         </animation>
      </animations>
   </visualization>

   <visualization size="32" layerCount="1" angle="45">
      <layers>
         <layer id="0" z="100" />
      </layers>
      <directions>
         <direction id="0" />
         <direction id="1" />
         <direction id="2" />
         <direction id="3" />
         <direction id="4" />
         <direction id="5" />
         <direction id="6" />
         <direction id="7" />
      </directions>
      <colors />
      <postures defaultPosture="std">
         <posture id="std" animationId="0" />
      </postures>
      <animations>
         <animation id="0">
            <animationLayer id="0" loopCount="0">
               <frameSequence>
                  <frame id="0" />
               </frameSequence>
            </animationLayer>
         </animation>
      </animations>
   </visualization>

   <visualization size="64" layerCount="1" angle="45">
      <layers>
         <layer id="0" z="100" />
      </layers>
      <directions>
         <direction id="0" />
         <direction id="1" />
         <direction id="2" />
         <direction id="3" />
         <direction id="4" />
         <direction id="5" />
         <direction id="6" />
         <direction id="7" />
      </directions>
      <colors />
      <postures defaultPosture="std">
         <posture id="std" animationId="0" />
      </postures>
      <animations>
         <animation id="0">
            <animationLayer id="0" loopCount="0">
               <frameSequence>
                  <frame id="0" />
               </frameSequence>
            </animationLayer>
         </animation>
      </animations>
   </visualization>
</graphics>
</visualizationData>`);
    default:
      return null;
  }
}
__name(getPlaceholderVisualizationXml, "getPlaceholderVisualizationXml");
