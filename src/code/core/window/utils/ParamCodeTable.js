var ParamCodeTable = class extends WindowParam {
  static {
    __name(this, "ParamCodeTable");
  }
  static fillTables(codeTable, reverseTable = null) {
    codeTable.null = WindowParam.WINDOW_PARAM_NULL;
    codeTable.bound_to_parent_rect = WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT;
    codeTable.child_window = WindowParam.WINDOW_PARAM_CHILD_WINDOW;
    codeTable.embedded_controller = WindowParam.WINDOW_PARAM_EMBEDDED_CONTROLLER;
    codeTable.expand_to_accommodate_children = WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN;
    codeTable.input_event_processor = WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    codeTable.internal_event_handling = WindowParam.WINDOW_PARAM_INTERNAL_EVENT_HANDLING;
    codeTable.mouse_dragging_target = WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET;
    codeTable.mouse_dragging_trigger = WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER;
    codeTable.mouse_scaling_target = WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET;
    codeTable.mouse_scaling_trigger = WindowParam.WINDOW_PARAM_MOUSE_SCALING_TRIGGER;
    codeTable.horizontal_mouse_scaling_trigger = WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER;
    codeTable.vertical_mouse_scaling_trigger = WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER;
    codeTable.observe_parent_input_events = WindowParam.WINDOW_PARAM_OBSERVE_PARENT_INPUT_EVENTS;
    codeTable.parent_window = WindowParam.WINDOW_PARAM_PARENT_WINDOW;
    codeTable.resize_to_accommodate_children = WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN;
    codeTable.relative_horizontal_scale_center = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER;
    codeTable.relative_horizontal_scale_fixed = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED;
    codeTable.relative_horizontal_scale_move = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE;
    codeTable.relative_horizontal_scale_strech = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH;
    codeTable.relative_scale_center = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_CENTER;
    codeTable.relative_scale_fixed = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_FIXED;
    codeTable.relative_scale_move = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_MOVE;
    codeTable.relative_scale_strech = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_STRECH;
    codeTable.relative_vertical_scale_center = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER;
    codeTable.relative_vertical_scale_fixed = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED;
    codeTable.relative_vertical_scale_move = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE;
    codeTable.relative_vertical_scale_strech = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH;
    codeTable.on_resize_align_left = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_LEFT;
    codeTable.on_resize_align_right = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_RIGHT;
    codeTable.on_resize_align_center = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_CENTER;
    codeTable.on_resize_align_top = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_TOP;
    codeTable.on_resize_align_bottom = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_BOTTOM;
    codeTable.on_resize_align_middle = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_MIDDLE;
    codeTable.on_accommodate_align_left = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_LEFT;
    codeTable.on_accommodate_align_right = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_RIGHT;
    codeTable.on_accommodate_align_center = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_CENTER;
    codeTable.on_accommodate_align_top = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_TOP;
    codeTable.on_accommodate_align_bottom = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_BOTTOM;
    codeTable.on_accommodate_align_middle = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_MIDDLE;
    codeTable.route_input_events_to_parent = WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT;
    codeTable.use_parent_graphic_context = WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
    codeTable.draggable_with_mouse = WindowParam.WINDOW_PARAM_DRAGGABLE_WITH_MOUSE;
    codeTable.scalable_with_mouse = WindowParam.WINDOW_PARAM_SCALABLE_WITH_MOUSE;
    codeTable.reflect_horizontal_resize_to_parent = WindowParam.WINDOW_PARAM_REFLECT_HORIZONTAL_RESIZE_TO_PARENT;
    codeTable.reflect_vertical_resize_to_parent = WindowParam.WINDOW_PARAM_REFLECT_VERTICAL_RESIZE_TO_PARENT;
    codeTable.reflect_resize_to_parent = WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
    codeTable.force_clipping = WindowParam.WINDOW_PARAM_FORCE_CLIPPING;
    codeTable.inherit_caption = WindowParam.WINDOW_PARAM_INHERIT_CAPTION;
    if (reverseTable != null) for (let [name, code] of Object.entries(codeTable)) reverseTable[code] = name;
  }
};
