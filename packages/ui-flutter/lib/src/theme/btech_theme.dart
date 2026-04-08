import 'package:flutter/widgets.dart';
import '../token/btech_token.dart';

/// InheritedWidget that provides BTechToken down the widget tree.
class BTechTheme extends InheritedWidget {
  final BTechToken token;

  const BTechTheme({
    super.key,
    required this.token,
    required super.child,
  });

  /// Access the nearest BTechTheme in the widget tree.
  static BTechToken of(BuildContext context) {
    final theme = context.dependOnInheritedWidgetOfExactType<BTechTheme>();
    assert(theme != null, 'No BTechTheme found in the widget tree.');
    return theme!.token;
  }

  /// Optionally access the theme, returning null if not found.
  static BTechToken? maybeOf(BuildContext context) {
    return context
        .dependOnInheritedWidgetOfExactType<BTechTheme>()
        ?.token;
  }

  @override
  bool updateShouldNotify(BTechTheme oldWidget) {
    return token != oldWidget.token;
  }
}
