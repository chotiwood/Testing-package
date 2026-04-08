import 'dart:convert';
import 'package:flutter/services.dart';
import 'btech_token.dart';

class TokenLoader {
  static const String _defaultTenant = 'base';

  /// Load design tokens for the given tenant from bundled JSON assets.
  /// Falls back to base tokens if the tenant asset is not found.
  static Future<BTechToken> load([String? tenantId]) async {
    final tenant = tenantId ?? _defaultTenant;
    try {
      final jsonString = await rootBundle.loadString(
        'packages/ui_flutter/lib/assets/$tenant.json',
      );
      final Map<String, dynamic> json = jsonDecode(jsonString);
      return BTechToken.fromJson(json);
    } catch (_) {
      final jsonString = await rootBundle.loadString(
        'packages/ui_flutter/lib/assets/base.json',
      );
      final Map<String, dynamic> json = jsonDecode(jsonString);
      return BTechToken.fromJson(json);
    }
  }

  /// Resolve tenant from --dart-define=TENANT=xxx
  static String resolveTenant() {
    const tenant = String.fromEnvironment('TENANT', defaultValue: 'base');
    return tenant;
  }
}
