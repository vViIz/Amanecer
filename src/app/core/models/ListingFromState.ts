export interface FieldState {
  value: string | number | boolean | null;
  touched?: boolean;
  //state: 'none' | 'error' | 'valid';
}

export interface SectionState {
  visited: boolean;
  //valid: boolean | null;
  fields: {
    [key: string]: FieldState;
  };
}

export interface FormState {
  activeIndex: number;
  sections: {
    [key: string]: SectionState; 
  };
}