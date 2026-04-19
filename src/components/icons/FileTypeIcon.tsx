import Svg, { G, Path, Rect } from 'react-native-svg';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { system } from '@/src/theme/colors';

export type FileKind = 'pdf' | 'doc' | 'sheets' | 'dwg' | 'image' | 'other';

export function classifyFile({
  name,
  mimeType,
}: {
  name: string;
  mimeType?: string;
}): FileKind {
  const n = name.toLowerCase();
  if (mimeType?.startsWith('image/')) return 'image';
  if (/\.(png|jpe?g|gif|webp|heic|heif|bmp)$/.test(n)) return 'image';
  if (mimeType === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (n.endsWith('.dwg') || n.endsWith('.dxf') || mimeType === 'application/acad') return 'dwg';
  if (n.endsWith('.xls') || n.endsWith('.xlsx') || n.endsWith('.csv')) return 'sheets';
  if (n.endsWith('.doc') || n.endsWith('.docx') || n.endsWith('.txt')) return 'doc';
  return 'other';
}

export type FileTypeIconProps = {
  kind: FileKind;
  uri?: string;
  size?: number;
};

/**
 * Dispatches to a file-type icon per Innovapptive DS 2.0 Document icons (node 21:980).
 * - image: renders the actual thumbnail via expo-image
 * - pdf/doc/sheets/dwg: renders an inline SVG pulled from the Figma assets
 * - other: generic doc
 */
export function FileTypeIcon({ kind, uri, size = 38 }: FileTypeIconProps) {
  if (kind === 'image' && uri) {
    return (
      <View style={[styles.imageWrap, { width: size + 12, height: size + 12 }]}>
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={120}
        />
      </View>
    );
  }

  if (kind === 'pdf') {
    return (
      <Svg width={size * 0.78} height={size} viewBox="0 0 24.7742 31.3469" fill="none">
        <G>
          <Rect x="4" y="15" width="17" height="11" fill="white" />
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M24.7742 8.76V28.872C24.7742 30.239 23.6265 31.3469 22.2113 31.3469H2.56287C1.1472 31.3469 0 30.239 0 28.872V2.47494C0 1.10792 1.1472 0 2.56287 0H15.79L24.7742 8.76Z"
            fill="#E63934"
          />
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M24.774 8.76H18.3602C16.9142 8.76 15.79 7.67755 15.79 6.27625L15.79 0L24.774 8.76Z"
            fill="#FB8D8D"
          />
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M19.0137 16.6761C18.7932 16.6056 18.5809 16.5698 18.3761 16.5698C18.1435 16.5698 17.9838 16.6163 17.8963 16.7094C17.8093 16.8025 17.7658 16.967 17.7658 17.2036V17.6557H18.7432V18.5638H17.7658V22.3034H16.5817V18.5638H15.9715V17.6557H16.5817V17.2036C16.5817 16.6276 16.7294 16.2113 17.0246 15.9541C17.3199 15.697 17.7638 15.5687 18.3574 15.5687C18.636 15.5687 18.9312 15.6054 19.2432 15.6794L19.0137 16.6761ZM14.0538 21.8513C13.8333 22.0315 13.6007 22.175 13.356 22.2813C13.1113 22.3876 12.8333 22.4405 12.5213 22.4405C11.9156 22.4405 11.452 22.2294 11.1309 21.8072C10.8094 21.3845 10.6491 20.7879 10.6491 20.017C10.6491 19.2284 10.8255 18.6157 11.1789 18.1783C11.5324 17.7414 12.0283 17.5225 12.6679 17.5225C12.8944 17.5225 13.1265 17.5675 13.3651 17.6576C13.6038 17.7478 13.8015 17.8624 13.9572 18.001V15.7058H15.1413V22.3034H14.0538V21.8513ZM13.9572 18.9448C13.8318 18.8356 13.6766 18.7386 13.4915 18.6544C13.3065 18.5706 13.1174 18.5285 12.9248 18.5285C12.6067 18.5285 12.3514 18.6607 12.1588 18.9247C11.9656 19.1892 11.8696 19.5473 11.8696 19.9994C11.8696 20.4456 11.9485 20.7953 12.1057 21.0495C12.2634 21.3037 12.5071 21.4305 12.8378 21.4305C13.0335 21.4305 13.2332 21.387 13.4364 21.2998C13.6397 21.2126 13.8136 21.1053 13.9572 20.9785V18.9448ZM8.89618 22.1393C8.60546 22.3401 8.25862 22.4405 7.85465 22.4405C7.32226 22.4405 6.86823 22.2798 6.49207 21.9576V24.0534H5.30796V17.6557H6.40005V18.1117C6.62049 17.9285 6.85205 17.7845 7.09524 17.6797C7.33844 17.5749 7.61753 17.5225 7.93251 17.5225C8.54125 17.5225 9.00488 17.7292 9.3229 18.143C9.64092 18.5564 9.80018 19.1574 9.80018 19.946C9.80018 20.4456 9.72232 20.8854 9.56609 21.2665C9.40986 21.6475 9.18689 21.9385 8.89618 22.1393ZM8.33648 18.9071C8.17419 18.6544 7.93251 18.5285 7.61146 18.5285C7.41883 18.5285 7.22063 18.5721 7.01738 18.6588C6.81363 18.746 6.63869 18.8532 6.49207 18.9801V21.0137C6.61746 21.1234 6.77267 21.2199 6.95772 21.3042C7.14277 21.3884 7.33287 21.4305 7.52905 21.4305C7.85313 21.4305 8.10947 21.2968 8.29755 21.0294C8.48563 20.762 8.57967 20.4069 8.57967 19.9641C8.57967 19.512 8.49827 19.1598 8.33648 18.9071Z"
            fill="white"
          />
        </G>
      </Svg>
    );
  }

  if (kind === 'sheets') {
    return <FoldedDoc size={size} color="#28B446" />;
  }

  if (kind === 'dwg') {
    return (
      <Svg width={size * 0.78} height={size} viewBox="0 0 25.1816 41" fill="none">
        <Path
          d="M8 41H6V37H8V41ZM6 15V37H2.61523C1.39825 37 0.412109 36.0772 0.412109 34.9385V13H4V15H6ZM0.412109 13H0V11H0.412109V13ZM8 5H6V0H8V5ZM4 9V11H0.412109V7.06152C0.412043 5.92284 1.39819 5 2.61523 5H6V9H4ZM8 5H15.8145L25.1816 13.7646V34.9385C25.1816 36.0772 24.1946 37 22.9785 37H8V15H10V13H19V11H10V9H8V5Z"
          fill="#61656D"
        />
      </Svg>
    );
  }

  // doc + other (fallback)
  return <FoldedDoc size={size} color={kind === 'doc' ? '#518EF8' : system.text.tertiary} />;
}

function FoldedDoc({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size * 0.78} height={size} viewBox="0 0 24.77 32" fill="none">
      <Path
        d="M24.77 8.76469V29.9385C24.77 31.0772 23.8237 31.9999 22.658 31.9999H2.11205C0.945405 31.9999 3.25271e-09 31.0772 3.25271e-09 29.9385V2.06144C-6.40312e-05 0.92275 0.945341 0 2.11205 0H15.7901L24.77 8.76469Z"
        fill={color}
      />
      <Path
        d="M24.774 8.76H18.3602C16.9142 8.76 15.79 7.67755 15.79 6.27625L15.79 0L24.774 8.76Z"
        fill="white"
        opacity={0.4}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  imageWrap: {
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#D9D9D9',
  },
});
