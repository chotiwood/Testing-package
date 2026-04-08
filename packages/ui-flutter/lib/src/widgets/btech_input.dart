import 'package:flutter/widgets.dart';
import '../theme/btech_theme.dart';
import '../token/btech_token.dart';

enum BTechInputSize { sm, md, lg }

class BTechInput extends StatefulWidget {
  final String? label;
  final String? error;
  final String? hint;
  final String? placeholder;
  final BTechInputSize size;
  final bool disabled;
  final String? value;
  final ValueChanged<String>? onChanged;

  const BTechInput({
    super.key,
    this.label,
    this.error,
    this.hint,
    this.placeholder,
    this.size = BTechInputSize.md,
    this.disabled = false,
    this.value,
    this.onChanged,
  });

  @override
  State<BTechInput> createState() => _BTechInputState();
}

class _BTechInputState extends State<BTechInput> {
  late TextEditingController _controller;
  final FocusNode _focusNode = FocusNode();
  bool _focused = false;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.value);
    _focusNode.addListener(_onFocusChange);
  }

  @override
  void didUpdateWidget(BTechInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != oldWidget.value && widget.value != _controller.text) {
      _controller.text = widget.value ?? '';
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.removeListener(_onFocusChange);
    _focusNode.dispose();
    super.dispose();
  }

  void _onFocusChange() {
    setState(() => _focused = _focusNode.hasFocus);
  }

  @override
  Widget build(BuildContext context) {
    final token = BTechTheme.of(context);
    final hasError = widget.error != null && widget.error!.isNotEmpty;

    final double paddingH;
    final double paddingV;
    final double fontSize;
    final double borderRadius;

    switch (widget.size) {
      case BTechInputSize.sm:
        paddingV = token.spacing.xs;
        paddingH = token.spacing.sm;
        fontSize = token.font.size.sm;
        borderRadius = token.radius.sm;
      case BTechInputSize.md:
        paddingV = token.spacing.sm;
        paddingH = token.spacing.md;
        fontSize = token.font.size.md;
        borderRadius = token.radius.md;
      case BTechInputSize.lg:
        paddingV = token.spacing.md;
        paddingH = token.spacing.md;
        fontSize = token.font.size.lg;
        borderRadius = token.radius.md;
    }

    final Color borderColor;
    if (hasError) {
      borderColor = token.color.error;
    } else if (_focused) {
      borderColor = token.color.primary;
    } else {
      borderColor = token.color.text.disabled;
    }

    final textColor =
        widget.disabled ? token.color.text.disabled : token.color.text.primary;
    final bgColor =
        widget.disabled ? token.color.surface : token.color.background;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.label != null)
          Padding(
            padding: EdgeInsets.only(bottom: token.spacing.xxs),
            child: Text(
              widget.label!,
              style: TextStyle(
                fontFamily: token.font.family.primary,
                fontSize: token.font.size.sm,
                fontWeight: token.font.weight.medium,
                color: hasError ? token.color.error : token.color.text.primary,
              ),
            ),
          ),
        Container(
          decoration: BoxDecoration(
            color: bgColor,
            borderRadius: BorderRadius.circular(borderRadius),
            border: Border.all(color: borderColor),
          ),
          child: EditableText(
            controller: _controller,
            focusNode: _focusNode,
            style: TextStyle(
              fontFamily: token.font.family.primary,
              fontSize: fontSize,
              fontWeight: token.font.weight.regular,
              color: textColor,
              height: token.font.lineHeight.normal,
            ),
            cursorColor: token.color.primary,
            backgroundCursorColor: token.color.surface,
            readOnly: widget.disabled,
            onChanged: widget.onChanged,
            selectionColor: token.color.primary.withValues(alpha: 0.3),
          ),
          padding: EdgeInsets.symmetric(
            horizontal: paddingH,
            vertical: paddingV,
          ),
        ),
        if (widget.error != null || widget.hint != null)
          Padding(
            padding: EdgeInsets.only(top: token.spacing.xxs),
            child: Text(
              widget.error ?? widget.hint ?? '',
              style: TextStyle(
                fontFamily: token.font.family.primary,
                fontSize: token.font.size.xs,
                color: hasError
                    ? token.color.error
                    : token.color.text.secondary,
              ),
            ),
          ),
      ],
    );
  }
}
