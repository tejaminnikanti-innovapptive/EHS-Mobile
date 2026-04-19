import Svg, { Path } from 'react-native-svg';
import { system } from '@/src/theme/colors';

export type PinShapeProps = {
  width?: number;
  height?: number;
  fill?: string;
  stroke?: string;
};

/**
 * Map pin outline (teardrop). From Figma asset on node 2622:217846.
 * Default: primary brand fill, white stroke.
 */
export function PinShape({
  width = 30,
  height = 33,
  fill = system.primaryBrand.base,
  stroke = system.surface.primary,
}: PinShapeProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 34.0023 37.3281" fill="none">
      <Path
        d="M17.0021 1C23.2841 1 29.2735 4.71831 31.7775 10.5723C34.1025 16.0081 32.8542 20.638 30.2199 24.6279C27.6352 28.5427 23.638 31.952 20.38 35.0029L20.3771 35.0059C19.4595 35.8577 18.2531 36.3294 17.0011 36.3271L17.0021 36.3281L17.0002 36.3271L16.9982 36.3281V36.3271C15.7474 36.3285 14.542 35.8569 13.6252 35.0059L13.6203 35.001C10.3735 31.9422 6.37477 28.5339 3.78825 24.625C1.15096 20.6392 -0.102788 16.0143 2.22477 10.5723V10.5713C4.73206 4.718 10.7199 1.00003 17.0021 1Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
