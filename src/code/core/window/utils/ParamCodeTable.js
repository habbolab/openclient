var ParamCodeTable = class extends WindowParam {
  static {
    __name(this, "ParamCodeTable");
  }
  static fillTables(e, t = null) {
    e.null = WindowParam.WINDOW_PARAM_NULL;
    e.bound_to_parent_rect = WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT;
    e.child_window = WindowParam.WINDOW_PARAM_CHILD_WINDOW;
    e.embedded_controller = WindowParam.WINDOW_PARAM_EMBEDDED_CONTROLLER;
    e.expand_to_accommodate_children = WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN;
    e.input_event_processor = WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    e.internal_event_handling = WindowParam.WINDOW_PARAM_INTERNAL_EVENT_HANDLING;
    e.mouse_dragging_target = WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET;
    e.mouse_dragging_trigger = WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER;
    e.mouse_scaling_target = WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET;
    e.mouse_scaling_trigger = WindowParam.WINDOW_PARAM_MOUSE_SCALING_TRIGGER;
    e.horizontal_mouse_scaling_trigger = WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER;
    e.vertical_mouse_scaling_trigger = WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER;
    e.observe_parent_input_events = WindowParam.WINDOW_PARAM_OBSERVE_PARENT_INPUT_EVENTS;
    e.parent_window = WindowParam.WINDOW_PARAM_PARENT_WINDOW;
    e.resize_to_accommodate_children = WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN;
    e.relative_horizontal_scale_center = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER;
    e.relative_horizontal_scale_fixed = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED;
    e.relative_horizontal_scale_move = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE;
    e.relative_horizontal_scale_strech = WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH;
    e.relative_scale_center = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_CENTER;
    e.relative_scale_fixed = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_FIXED;
    e.relative_scale_move = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_MOVE;
    e.relative_scale_strech = WindowParam.WINDOW_PARAM_RELATIVE_SCALE_STRECH;
    e.relative_vertical_scale_center = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER;
    e.relative_vertical_scale_fixed = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED;
    e.relative_vertical_scale_move = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE;
    e.relative_vertical_scale_strech = WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH;
    e.on_resize_align_left = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_LEFT;
    e.on_resize_align_right = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_RIGHT;
    e.on_resize_align_center = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_CENTER;
    e.on_resize_align_top = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_TOP;
    e.on_resize_align_bottom = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_BOTTOM;
    e.on_resize_align_middle = WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_MIDDLE;
    e.on_accommodate_align_left = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_LEFT;
    e.on_accommodate_align_right = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_RIGHT;
    e.on_accommodate_align_center = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_CENTER;
    e.on_accommodate_align_top = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_TOP;
    e.on_accommodate_align_bottom = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_BOTTOM;
    e.on_accommodate_align_middle = WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_MIDDLE;
    e.route_input_events_to_parent = WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT;
    e.use_parent_graphic_context = WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
    e.draggable_with_mouse = WindowParam.WINDOW_PARAM_DRAGGABLE_WITH_MOUSE;
    e.scalable_with_mouse = WindowParam.WINDOW_PARAM_SCALABLE_WITH_MOUSE;
    e.reflect_horizontal_resize_to_parent = WindowParam.WINDOW_PARAM_REFLECT_HORIZONTAL_RESIZE_TO_PARENT;
    e.reflect_vertical_resize_to_parent = WindowParam.WINDOW_PARAM_REFLECT_VERTICAL_RESIZE_TO_PARENT;
    e.reflect_resize_to_parent = WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
    e.force_clipping = WindowParam.WINDOW_PARAM_FORCE_CLIPPING;
    e.inherit_caption = WindowParam.WINDOW_PARAM_INHERIT_CAPTION;
    if (t != null) for (let [r, a] of Object.entries(e)) t[a] = r;
  }
};
