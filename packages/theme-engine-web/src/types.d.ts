export interface ColorTextTokens {
    primary: string;
    secondary: string;
    disabled: string;
    inverse: string;
}
export interface ColorTokens {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    error: string;
    success: string;
    warning: string;
    text: ColorTextTokens;
}
export interface FontFamilyTokens {
    primary: string;
    mono: string;
}
export interface FontSizeTokens {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
    xxxl: string;
}
export interface FontWeightTokens {
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
}
export interface FontLineHeightTokens {
    tight: string;
    normal: string;
    relaxed: string;
}
export interface FontTokens {
    family: FontFamilyTokens;
    size: FontSizeTokens;
    weight: FontWeightTokens;
    lineHeight: FontLineHeightTokens;
}
export interface SpacingTokens {
    xxs: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
    xxxl: string;
}
export interface RadiusTokens {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
}
export interface ShadowTokens {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
}
export interface TransitionTokens {
    fast: string;
    normal: string;
    slow: string;
}
export interface DesignTokens {
    color: ColorTokens;
    font: FontTokens;
    spacing: SpacingTokens;
    radius: RadiusTokens;
    shadow: ShadowTokens;
    transition: TransitionTokens;
}
//# sourceMappingURL=types.d.ts.map