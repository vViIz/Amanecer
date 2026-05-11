export interface LocationTag {
  type: 'district' | 'neighborhood' | 'street'; 
  value: string;
  labelKey?: string,
}