export type TSmartSelectorItem<T> = {
  id: T;
  iconSrc: string;
  name: string;
  disabled?: boolean;
  tintColor?: string;
};

export enum ESelectorVariant {
  ICON = 'Icon',
  BUTTON = 'Button',
}
