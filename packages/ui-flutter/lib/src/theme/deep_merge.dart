/// Deep merge two JSON-like Maps.
/// Values from [override] take precedence. Nested maps are merged recursively.
Map<String, dynamic> deepMerge(
  Map<String, dynamic> base,
  Map<String, dynamic> override,
) {
  final result = Map<String, dynamic>.from(base);

  for (final key in override.keys) {
    final baseVal = result[key];
    final overrideVal = override[key];

    if (baseVal is Map<String, dynamic> && overrideVal is Map<String, dynamic>) {
      result[key] = deepMerge(baseVal, overrideVal);
    } else {
      result[key] = overrideVal;
    }
  }

  return result;
}
