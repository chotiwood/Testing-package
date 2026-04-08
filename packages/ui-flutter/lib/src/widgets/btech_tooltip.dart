import 'package:flutter/widgets.dart';
import '../theme/btech_theme.dart';

enum BTechTooltipPosition { top, bottom, left, right }

class BTechTooltip extends StatefulWidget {
  final String message;
  final BTechTooltipPosition position;
  final Widget child;

  const BTechTooltip({
    super.key,
    required this.message,
    this.position = BTechTooltipPosition.top,
    required this.child,
  });

  @override
  State<BTechTooltip> createState() => _BTechTooltipState();
}

class _BTechTooltipState extends State<BTechTooltip>
    with SingleTickerProviderStateMixin {
  final _overlayController = OverlayPortalController();
  final _link = LayerLink();
  late AnimationController _animController;
  late Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 150),
    );
    _fadeAnimation = CurvedAnimation(
      parent: _animController,
      curve: Curves.easeOut,
    );
  }

  @override
  void dispose() {
    _animController.dispose();
    super.dispose();
  }

  void _show() {
    _overlayController.show();
    _animController.forward();
  }

  void _hide() {
    _animController.reverse().then((_) {
      if (mounted) _overlayController.hide();
    });
  }

  Offset _getOffset(double tooltipWidth, double tooltipHeight) {
    const gap = 8.0;
    switch (widget.position) {
      case BTechTooltipPosition.top:
        return Offset(0, -(tooltipHeight + gap));
      case BTechTooltipPosition.bottom:
        return Offset(0, gap);
      case BTechTooltipPosition.left:
        return Offset(-(tooltipWidth + gap), 0);
      case BTechTooltipPosition.right:
        return Offset(gap, 0);
    }
  }

  Alignment _getTargetAnchor() {
    switch (widget.position) {
      case BTechTooltipPosition.top:
        return Alignment.topCenter;
      case BTechTooltipPosition.bottom:
        return Alignment.bottomCenter;
      case BTechTooltipPosition.left:
        return Alignment.centerLeft;
      case BTechTooltipPosition.right:
        return Alignment.centerRight;
    }
  }

  Alignment _getFollowerAnchor() {
    switch (widget.position) {
      case BTechTooltipPosition.top:
        return Alignment.bottomCenter;
      case BTechTooltipPosition.bottom:
        return Alignment.topCenter;
      case BTechTooltipPosition.left:
        return Alignment.centerRight;
      case BTechTooltipPosition.right:
        return Alignment.centerLeft;
    }
  }

  @override
  Widget build(BuildContext context) {
    final token = BTechTheme.of(context);

    return CompositedTransformTarget(
      link: _link,
      child: OverlayPortal(
        controller: _overlayController,
        overlayChildBuilder: (context) {
          return CompositedTransformFollower(
            link: _link,
            targetAnchor: _getTargetAnchor(),
            followerAnchor: _getFollowerAnchor(),
            child: FadeTransition(
              opacity: _fadeAnimation,
              child: IgnorePointer(
                child: Container(
                  padding: EdgeInsets.symmetric(
                    horizontal: token.spacing.sm,
                    vertical: token.spacing.xs,
                  ),
                  decoration: BoxDecoration(
                    color: token.color.text.primary,
                    borderRadius: BorderRadius.circular(token.radius.sm),
                  ),
                  child: Text(
                    widget.message,
                    style: TextStyle(
                      fontFamily: token.font.family.primary,
                      fontSize: token.font.size.xs,
                      fontWeight: token.font.weight.medium,
                      color: token.color.text.inverse,
                      height: token.font.lineHeight.normal,
                    ),
                  ),
                ),
              ),
            ),
          );
        },
        child: GestureDetector(
          onLongPress: _show,
          onLongPressEnd: (_) => _hide(),
          child: MouseRegion(
            onEnter: (_) => _show(),
            onExit: (_) => _hide(),
            child: widget.child,
          ),
        ),
      ),
    );
  }
}
