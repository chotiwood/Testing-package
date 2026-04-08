import 'package:flutter/widgets.dart';
import '../theme/btech_theme.dart';

enum BTechButtonVariant { primary, secondary, outline, ghost }
enum BTechButtonSize { sm, md, lg }

class BTechButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final BTechButtonVariant variant;
  final BTechButtonSize size;

  const BTechButton({
    super.key,
    required this.label,
    this.onPressed,
    this.variant = BTechButtonVariant.primary,
    this.size = BTechButtonSize.md,
  });

  @override
  Widget build(BuildContext context) {
    final token = BTechTheme.of(context);

    final Color bgColor;
    final Color textColor;
    final Border? border;

    switch (variant) {
      case BTechButtonVariant.primary:
        bgColor = token.color.primary;
        textColor = token.color.text.inverse;
        border = null;
      case BTechButtonVariant.secondary:
        bgColor = token.color.secondary;
        textColor = token.color.text.inverse;
        border = null;
      case BTechButtonVariant.outline:
        bgColor = const Color(0x00000000);
        textColor = token.color.primary;
        border = Border.all(color: token.color.primary, width: 2);
      case BTechButtonVariant.ghost:
        bgColor = const Color(0x00000000);
        textColor = token.color.primary;
        border = null;
    }

    final double paddingH;
    final double paddingV;
    final double fontSize;
    final double borderRadius;

    switch (size) {
      case BTechButtonSize.sm:
        paddingV = token.spacing.xs;
        paddingH = token.spacing.sm;
        fontSize = token.font.size.sm;
        borderRadius = token.radius.sm;
      case BTechButtonSize.md:
        paddingV = token.spacing.sm;
        paddingH = token.spacing.md;
        fontSize = token.font.size.md;
        borderRadius = token.radius.md;
      case BTechButtonSize.lg:
        paddingV = token.spacing.md;
        paddingH = token.spacing.lg;
        fontSize = token.font.size.lg;
        borderRadius = token.radius.md;
    }

    return GestureDetector(
      onTap: onPressed,
      child: Container(
        padding: EdgeInsets.symmetric(
          horizontal: paddingH,
          vertical: paddingV,
        ),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(borderRadius),
          border: border,
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontFamily: token.font.family.primary,
            fontSize: fontSize,
            fontWeight: token.font.weight.medium,
            color: textColor,
            height: token.font.lineHeight.normal,
          ),
        ),
      ),
    );
  }
}
