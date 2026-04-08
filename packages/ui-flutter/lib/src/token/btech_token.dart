import 'dart:ui';

class ColorTextToken {
  final Color primary;
  final Color secondary;
  final Color disabled;
  final Color inverse;

  const ColorTextToken({
    required this.primary,
    required this.secondary,
    required this.disabled,
    required this.inverse,
  });

  factory ColorTextToken.fromJson(Map<String, dynamic> json) {
    return ColorTextToken(
      primary: _parseColor(json['primary'] as String),
      secondary: _parseColor(json['secondary'] as String),
      disabled: _parseColor(json['disabled'] as String),
      inverse: _parseColor(json['inverse'] as String),
    );
  }
}

class ColorToken {
  final Color primary;
  final Color secondary;
  final Color background;
  final Color surface;
  final Color error;
  final Color success;
  final Color warning;
  final ColorTextToken text;

  const ColorToken({
    required this.primary,
    required this.secondary,
    required this.background,
    required this.surface,
    required this.error,
    required this.success,
    required this.warning,
    required this.text,
  });

  factory ColorToken.fromJson(Map<String, dynamic> json) {
    return ColorToken(
      primary: _parseColor(json['primary'] as String),
      secondary: _parseColor(json['secondary'] as String),
      background: _parseColor(json['background'] as String),
      surface: _parseColor(json['surface'] as String),
      error: _parseColor(json['error'] as String),
      success: _parseColor(json['success'] as String),
      warning: _parseColor(json['warning'] as String),
      text: ColorTextToken.fromJson(json['text'] as Map<String, dynamic>),
    );
  }
}

class FontFamilyToken {
  final String primary;
  final String mono;

  const FontFamilyToken({required this.primary, required this.mono});

  factory FontFamilyToken.fromJson(Map<String, dynamic> json) {
    return FontFamilyToken(
      primary: _extractFontFamily(json['primary'] as String),
      mono: _extractFontFamily(json['mono'] as String),
    );
  }
}

class FontSizeToken {
  final double xs;
  final double sm;
  final double md;
  final double lg;
  final double xl;
  final double xxl;
  final double xxxl;

  const FontSizeToken({
    required this.xs,
    required this.sm,
    required this.md,
    required this.lg,
    required this.xl,
    required this.xxl,
    required this.xxxl,
  });

  factory FontSizeToken.fromJson(Map<String, dynamic> json) {
    return FontSizeToken(
      xs: _parsePx(json['xs'] as String),
      sm: _parsePx(json['sm'] as String),
      md: _parsePx(json['md'] as String),
      lg: _parsePx(json['lg'] as String),
      xl: _parsePx(json['xl'] as String),
      xxl: _parsePx(json['xxl'] as String),
      xxxl: _parsePx(json['xxxl'] as String),
    );
  }
}

class FontWeightToken {
  final FontWeight regular;
  final FontWeight medium;
  final FontWeight semibold;
  final FontWeight bold;

  const FontWeightToken({
    required this.regular,
    required this.medium,
    required this.semibold,
    required this.bold,
  });

  factory FontWeightToken.fromJson(Map<String, dynamic> json) {
    return FontWeightToken(
      regular: _parseFontWeight(json['regular'] as String),
      medium: _parseFontWeight(json['medium'] as String),
      semibold: _parseFontWeight(json['semibold'] as String),
      bold: _parseFontWeight(json['bold'] as String),
    );
  }
}

class FontLineHeightToken {
  final double tight;
  final double normal;
  final double relaxed;

  const FontLineHeightToken({
    required this.tight,
    required this.normal,
    required this.relaxed,
  });

  factory FontLineHeightToken.fromJson(Map<String, dynamic> json) {
    return FontLineHeightToken(
      tight: double.parse(json['tight'] as String),
      normal: double.parse(json['normal'] as String),
      relaxed: double.parse(json['relaxed'] as String),
    );
  }
}

class FontToken {
  final FontFamilyToken family;
  final FontSizeToken size;
  final FontWeightToken weight;
  final FontLineHeightToken lineHeight;

  const FontToken({
    required this.family,
    required this.size,
    required this.weight,
    required this.lineHeight,
  });

  factory FontToken.fromJson(Map<String, dynamic> json) {
    return FontToken(
      family: FontFamilyToken.fromJson(json['family'] as Map<String, dynamic>),
      size: FontSizeToken.fromJson(json['size'] as Map<String, dynamic>),
      weight: FontWeightToken.fromJson(json['weight'] as Map<String, dynamic>),
      lineHeight: FontLineHeightToken.fromJson(
        json['lineHeight'] as Map<String, dynamic>,
      ),
    );
  }
}

class SpacingToken {
  final double xxs;
  final double xs;
  final double sm;
  final double md;
  final double lg;
  final double xl;
  final double xxl;
  final double xxxl;

  const SpacingToken({
    required this.xxs,
    required this.xs,
    required this.sm,
    required this.md,
    required this.lg,
    required this.xl,
    required this.xxl,
    required this.xxxl,
  });

  factory SpacingToken.fromJson(Map<String, dynamic> json) {
    return SpacingToken(
      xxs: _parsePx(json['xxs'] as String),
      xs: _parsePx(json['xs'] as String),
      sm: _parsePx(json['sm'] as String),
      md: _parsePx(json['md'] as String),
      lg: _parsePx(json['lg'] as String),
      xl: _parsePx(json['xl'] as String),
      xxl: _parsePx(json['xxl'] as String),
      xxxl: _parsePx(json['xxxl'] as String),
    );
  }
}

class RadiusToken {
  final double none;
  final double sm;
  final double md;
  final double lg;
  final double xl;
  final double full;

  const RadiusToken({
    required this.none,
    required this.sm,
    required this.md,
    required this.lg,
    required this.xl,
    required this.full,
  });

  factory RadiusToken.fromJson(Map<String, dynamic> json) {
    return RadiusToken(
      none: _parsePx(json['none'] as String),
      sm: _parsePx(json['sm'] as String),
      md: _parsePx(json['md'] as String),
      lg: _parsePx(json['lg'] as String),
      xl: _parsePx(json['xl'] as String),
      full: _parsePx(json['full'] as String),
    );
  }
}

class BTechToken {
  final ColorToken color;
  final FontToken font;
  final SpacingToken spacing;
  final RadiusToken radius;

  const BTechToken({
    required this.color,
    required this.font,
    required this.spacing,
    required this.radius,
  });

  factory BTechToken.fromJson(Map<String, dynamic> json) {
    return BTechToken(
      color: ColorToken.fromJson(json['color'] as Map<String, dynamic>),
      font: FontToken.fromJson(json['font'] as Map<String, dynamic>),
      spacing: SpacingToken.fromJson(json['spacing'] as Map<String, dynamic>),
      radius: RadiusToken.fromJson(json['radius'] as Map<String, dynamic>),
    );
  }
}

// -- Parsing helpers --

Color _parseColor(String hex) {
  String cleaned = hex.replaceAll('#', '');
  if (cleaned.length == 6) {
    cleaned = 'FF$cleaned';
  }
  return Color(int.parse(cleaned, radix: 16));
}

double _parsePx(String value) {
  return double.parse(value.replaceAll('px', ''));
}

FontWeight _parseFontWeight(String value) {
  final w = int.parse(value);
  const weights = {
    100: FontWeight.w100,
    200: FontWeight.w200,
    300: FontWeight.w300,
    400: FontWeight.w400,
    500: FontWeight.w500,
    600: FontWeight.w600,
    700: FontWeight.w700,
    800: FontWeight.w800,
    900: FontWeight.w900,
  };
  return weights[w] ?? FontWeight.w400;
}

/// Extract the first font family name, stripping quotes and fallbacks.
String _extractFontFamily(String fontString) {
  final first = fontString.split(',').first.trim();
  return first.replaceAll(RegExp(r"['\"]"), '');
}
