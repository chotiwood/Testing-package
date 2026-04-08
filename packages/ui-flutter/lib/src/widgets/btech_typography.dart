import 'package:flutter/widgets.dart';
import '../theme/btech_theme.dart';

enum BTechTypographyVariant {
  h1,
  h2,
  h3,
  h4,
  h5,
  h6,
  body1,
  body2,
  caption,
}

class BTechTypography extends StatelessWidget {
  final String text;
  final BTechTypographyVariant variant;
  final Color? color;
  final TextAlign? textAlign;
  final int? maxLines;
  final TextOverflow? overflow;

  const BTechTypography({
    super.key,
    required this.text,
    this.variant = BTechTypographyVariant.body1,
    this.color,
    this.textAlign,
    this.maxLines,
    this.overflow,
  });

  @override
  Widget build(BuildContext context) {
    final token = BTechTheme.of(context);
    final style = _resolveStyle(token);

    return Text(
      text,
      style: style.copyWith(color: color ?? style.color),
      textAlign: textAlign,
      maxLines: maxLines,
      overflow: overflow,
    );
  }

  TextStyle _resolveStyle(BTechToken token) {
    final family = token.font.family.primary;

    switch (variant) {
      case BTechTypographyVariant.h1:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.xxxl,
          fontWeight: token.font.weight.bold,
          height: token.font.lineHeight.tight,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.h2:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.xxl,
          fontWeight: token.font.weight.bold,
          height: token.font.lineHeight.tight,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.h3:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.xl,
          fontWeight: token.font.weight.semibold,
          height: token.font.lineHeight.tight,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.h4:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.lg,
          fontWeight: token.font.weight.semibold,
          height: token.font.lineHeight.normal,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.h5:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.md,
          fontWeight: token.font.weight.medium,
          height: token.font.lineHeight.normal,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.h6:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.sm,
          fontWeight: token.font.weight.medium,
          height: token.font.lineHeight.normal,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.body1:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.md,
          fontWeight: token.font.weight.regular,
          height: token.font.lineHeight.normal,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.body2:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.sm,
          fontWeight: token.font.weight.regular,
          height: token.font.lineHeight.normal,
          color: token.color.text.primary,
        );
      case BTechTypographyVariant.caption:
        return TextStyle(
          fontFamily: family,
          fontSize: token.font.size.xs,
          fontWeight: token.font.weight.regular,
          height: token.font.lineHeight.relaxed,
          color: token.color.text.secondary,
        );
    }
  }
}
