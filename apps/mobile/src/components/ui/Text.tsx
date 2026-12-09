import { Text as RNText, type TextProps } from 'react-native';
import { type as typeScale } from '@/design/tokens';

export type TextVariant =
  | 'display'
  | 'title'
  | 'label'
  | 'chip'
  | 'body'
  | 'meta'
  | 'button';

type Props = TextProps & {
  variant?: TextVariant;
  /** Override colour without losing the variant's font metrics. */
  color?: string;
};

export function Text({ variant = 'body', color, style, ...rest }: Props) {
  return (
    <RNText
      {...rest}
      style={[typeScale[variant], color ? { color } : null, style]}
    />
  );
}
