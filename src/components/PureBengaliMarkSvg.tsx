import Svg, { Circle, Path } from 'react-native-svg';

export type PureBengaliMark = 'ং' | 'ঃ' | 'ঁ';

export function isPureBengaliMark(letter: string): letter is PureBengaliMark {
  return letter === 'ং' || letter === 'ঃ' || letter === 'ঁ';
}

interface PureBengaliMarkSvgProps {
  letter: PureBengaliMark;
  size: number;
  color: string;
}

/**
 * Renders standalone Bengali Anusvara (`ং`), Visarga (`ঃ`), and Chandrabindu (`ঁ`)
 * cleanly as vector marks without Unicode's dotted base-placeholder circle (`◌`).
 */
export default function PureBengaliMarkSvg({ letter, size, color }: PureBengaliMarkSvgProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {letter === 'ং' && (
        <Circle cx={50} cy={50} r={22} fill="none" stroke={color} strokeWidth={9.5} />
      )}
      {letter === 'ঃ' && (
        <>
          <Circle cx={50} cy={34} r={11.5} fill="none" stroke={color} strokeWidth={7.5} />
          <Circle cx={50} cy={66} r={11.5} fill="none" stroke={color} strokeWidth={7.5} />
        </>
      )}
      {letter === 'ঁ' && (
        <>
          <Path
            d="M 22 48 Q 50 82 78 48"
            fill="none"
            stroke={color}
            strokeWidth={9.5}
            strokeLinecap="round"
          />
          <Circle cx={50} cy={32} r={7.5} fill={color} />
        </>
      )}
    </Svg>
  );
}
