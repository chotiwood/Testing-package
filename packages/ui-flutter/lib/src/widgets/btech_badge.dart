import 'package:flutter/widgets.dart';
import '../theme/btech_theme.dart';
import '../token/btech_token.dart';

enum BTechBadgeVariant { defaultVariant, primary, success, warning, error }
enum BTechBadgeSize { sm, md, lg }

class BTechBadge extends StatelessWidget {
  final String label;
  final BTechBadgeVariant variant;
  final BTechBadgeSize size;

  const BTechBadge({
    super.key,
    required this.label,
    this.variant = BTechBadgeVariant.defaultVariant,
    this.size = BTechBadgeSize.md,
  });

  @override
  Widget build(BuildContext context) {
    final token = BTechTheme.of(context);

    final Color bgColor;
    final Color textColor;

    switch (variant) {
      case BTechBadgeVariant.defaultVariant:
        bgColor = token.color.surface;
        textColor = token.color.text.primary;
      case BTechBadgeVariant.primary:
        bgColor = token.color.primary;
        textColor = token.color.text.inverse;
      case BTechBadgeVariant.success:
        bgColor = token.color.success;
        textColor = token.color.text.inverse;
      case BTechBadgeVariant.warning:
        bgColor = token.color.warning;
        textColor = token.color.text.primary;
      case BTechBadgeVariant.error:
        bgColor = token.color.error;
        textColor = token.color.text.inverse;
    }

    final double paddingH;
    final double paddingV;
    final double fontSize;

    switch (size) {
      case BTechBadgeSize.sm:
        paddingV = token.spacing.xxs;
        paddingH = token.spacing.xs;
        fontSize = token.font.size.xs;
      case BTechBadgeSize.md:
        paddingV = token.spacing.xxs;
        paddingH = token.spacing.sm;
        fontSize = token.font.size.sm;
      case BTechBadgeSize.lg:
        paddingV = token.spacing.xs;
        paddingH = token.spacing.sm;
        fontSize = token.font.size.md;
    }

    return Container(
      padding: EdgeInsets.symmetric(horizontal: paddingH, vertical: paddingV),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(token.radius.full),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontFamily: token.font.family.primary,
          fontSize: fontSize,
          fontWeight: token.font.weight.medium,
          color: textColor,
          height: token.font.lineHeight.tight,
        ),
      ),
    );
  }
}
