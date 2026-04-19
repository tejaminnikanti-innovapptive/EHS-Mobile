import { forwardRef } from 'react';
import { View, ViewStyle } from 'react-native';

/**
 * Android / web stub. PencilKit is iOS-only; the caller should fall back to
 * a JS-based markup overlay on other platforms.
 */
export const HAS_PENCIL_KIT = false;

export type PencilKitMarkupHandle = {
  getDrawing: () => Promise<string>;
  getPng: () => Promise<string>;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  showToolPicker: () => void;
};

export type PencilKitMarkupProps = {
  initialDrawing?: string;
  style?: ViewStyle;
  accessoryItemEnabled?: boolean;
  onAccessoryItemTapped?: () => void;
  onBeginDrawing?: () => void;
  onDrawingChanged?: () => void;
};

export const PencilKitMarkup = forwardRef<PencilKitMarkupHandle, PencilKitMarkupProps>(
  function PencilKitMarkup(_props, _ref) {
    return <View />;
  },
);
