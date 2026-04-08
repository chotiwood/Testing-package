import '../token/btech_token.dart';

/// In-memory registry for multi-tenant theme tokens.
/// Mirrors the web theme-engine-web API (registerTheme / loadTheme).
class ThemeRegistry {
  static final Map<String, BTechToken> _themes = {};

  /// Register token data for a tenant.
  /// Call this at app startup before any [load] calls.
  static void register(String tenantId, BTechToken token) {
    _themes[tenantId] = token;
  }

  /// Load tokens for a tenant from the registry.
  /// Falls back to 'base' if the requested tenant is not registered.
  /// Throws if no themes are registered at all.
  static BTechToken load(String tenantId) {
    final token = _themes[tenantId];
    if (token != null) return token;

    final base = _themes['base'];
    if (base != null) return base;

    throw StateError(
      'Theme "$tenantId" not found. '
      'Register themes with ThemeRegistry.register() before calling load().',
    );
  }

  /// Get all registered tenant IDs.
  static List<String> getRegisteredTenants() {
    return _themes.keys.toList();
  }

  /// Clear the token registry (useful for tests).
  static void clear() {
    _themes.clear();
  }
}
