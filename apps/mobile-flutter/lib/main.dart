import 'package:flutter/material.dart';
import 'package:ui_flutter/ui_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final tenantId = TokenLoader.resolveTenant();
  final token = await TokenLoader.load(tenantId);

  runApp(MyApp(token: token, tenantId: tenantId));
}

class MyApp extends StatelessWidget {
  final BTechToken token;
  final String tenantId;

  const MyApp({super.key, required this.token, required this.tenantId});

  @override
  Widget build(BuildContext context) {
    return BTechTheme(
      token: token,
      child: MaterialApp(
        title: 'ASD Design System',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.light(
            primary: token.color.primary,
            secondary: token.color.secondary,
            error: token.color.error,
            surface: token.color.surface,
          ),
          fontFamily: token.font.family.primary,
        ),
        home: DemoScreen(tenantId: tenantId),
      ),
    );
  }
}

class DemoScreen extends StatelessWidget {
  final String tenantId;

  const DemoScreen({super.key, required this.tenantId});

  @override
  Widget build(BuildContext context) {
    final token = BTechTheme.of(context);

    return Scaffold(
      backgroundColor: token.color.background,
      appBar: AppBar(
        title: const Text('ASD Design System'),
        backgroundColor: token.color.primary,
        foregroundColor: token.color.text.inverse,
      ),
      body: SingleChildScrollView(
        padding: EdgeInsets.all(token.spacing.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            BTechTypography(
              text: 'Current Tenant: $tenantId',
              variant: BTechTypographyVariant.body2,
              color: token.color.text.secondary,
            ),
            SizedBox(height: token.spacing.lg),

            // Typography
            const BTechTypography(text: 'Typography', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.md),
            const BTechTypography(text: 'Heading 1', variant: BTechTypographyVariant.h1),
            SizedBox(height: token.spacing.xs),
            const BTechTypography(text: 'Heading 2', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.xs),
            const BTechTypography(text: 'Heading 3', variant: BTechTypographyVariant.h3),
            SizedBox(height: token.spacing.xs),
            const BTechTypography(text: 'Body 1 - Regular text', variant: BTechTypographyVariant.body1),
            SizedBox(height: token.spacing.xs),
            const BTechTypography(text: 'Caption - Helper text', variant: BTechTypographyVariant.caption),

            SizedBox(height: token.spacing.xl),

            // Buttons
            const BTechTypography(text: 'Buttons', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.md),
            Wrap(
              spacing: token.spacing.sm,
              runSpacing: token.spacing.sm,
              children: const [
                BTechButton(label: 'Primary', variant: BTechButtonVariant.primary),
                BTechButton(label: 'Secondary', variant: BTechButtonVariant.secondary),
                BTechButton(label: 'Outline', variant: BTechButtonVariant.outline),
                BTechButton(label: 'Ghost', variant: BTechButtonVariant.ghost),
              ],
            ),
            SizedBox(height: token.spacing.sm),
            Wrap(
              spacing: token.spacing.sm,
              runSpacing: token.spacing.sm,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: const [
                BTechButton(label: 'Small', size: BTechButtonSize.sm),
                BTechButton(label: 'Medium', size: BTechButtonSize.md),
                BTechButton(label: 'Large', size: BTechButtonSize.lg),
              ],
            ),

            SizedBox(height: token.spacing.xl),

            // Badges
            const BTechTypography(text: 'Badges', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.md),
            Wrap(
              spacing: token.spacing.sm,
              runSpacing: token.spacing.sm,
              children: const [
                BTechBadge(label: 'Default', variant: BTechBadgeVariant.defaultVariant),
                BTechBadge(label: 'Primary', variant: BTechBadgeVariant.primary),
                BTechBadge(label: 'Success', variant: BTechBadgeVariant.success),
                BTechBadge(label: 'Warning', variant: BTechBadgeVariant.warning),
                BTechBadge(label: 'Error', variant: BTechBadgeVariant.error),
              ],
            ),
            SizedBox(height: token.spacing.sm),
            Wrap(
              spacing: token.spacing.sm,
              runSpacing: token.spacing.sm,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: const [
                BTechBadge(label: 'Small', size: BTechBadgeSize.sm, variant: BTechBadgeVariant.primary),
                BTechBadge(label: 'Medium', size: BTechBadgeSize.md, variant: BTechBadgeVariant.primary),
                BTechBadge(label: 'Large', size: BTechBadgeSize.lg, variant: BTechBadgeVariant.primary),
              ],
            ),

            SizedBox(height: token.spacing.xl),

            // Inputs
            const BTechTypography(text: 'Inputs', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.md),
            const BTechInput(label: 'Name', placeholder: 'Enter your name'),
            SizedBox(height: token.spacing.md),
            const BTechInput(
              label: 'Email',
              placeholder: 'you@example.com',
              hint: "We'll never share your email.",
            ),
            SizedBox(height: token.spacing.md),
            const BTechInput(
              label: 'Password',
              placeholder: 'Enter password',
              error: 'Password must be at least 8 characters',
            ),
            SizedBox(height: token.spacing.md),
            const BTechInput(
              label: 'Disabled',
              placeholder: 'Cannot edit',
              disabled: true,
            ),

            SizedBox(height: token.spacing.xl),

            // Tooltips
            const BTechTypography(text: 'Tooltips', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.md),
            const BTechTypography(
              text: 'Long press or hover on the buttons below:',
              variant: BTechTypographyVariant.body2,
            ),
            SizedBox(height: token.spacing.sm),
            Wrap(
              spacing: token.spacing.sm,
              runSpacing: token.spacing.sm,
              children: const [
                BTechTooltip(
                  message: 'Tooltip on top',
                  position: BTechTooltipPosition.top,
                  child: BTechButton(label: 'Top', variant: BTechButtonVariant.outline),
                ),
                BTechTooltip(
                  message: 'Tooltip on bottom',
                  position: BTechTooltipPosition.bottom,
                  child: BTechButton(label: 'Bottom', variant: BTechButtonVariant.outline),
                ),
                BTechTooltip(
                  message: 'Tooltip on left',
                  position: BTechTooltipPosition.left,
                  child: BTechButton(label: 'Left', variant: BTechButtonVariant.outline),
                ),
                BTechTooltip(
                  message: 'Tooltip on right',
                  position: BTechTooltipPosition.right,
                  child: BTechButton(label: 'Right', variant: BTechButtonVariant.outline),
                ),
              ],
            ),

            SizedBox(height: token.spacing.xl),

            // Colors
            const BTechTypography(text: 'Color Tokens', variant: BTechTypographyVariant.h2),
            SizedBox(height: token.spacing.md),
            Wrap(
              spacing: token.spacing.sm,
              runSpacing: token.spacing.sm,
              children: [
                _ColorSwatch('primary', token.color.primary, token),
                _ColorSwatch('secondary', token.color.secondary, token),
                _ColorSwatch('error', token.color.error, token),
                _ColorSwatch('success', token.color.success, token),
                _ColorSwatch('warning', token.color.warning, token),
                _ColorSwatch('surface', token.color.surface, token),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _ColorSwatch extends StatelessWidget {
  final String name;
  final Color color;
  final BTechToken token;

  const _ColorSwatch(this.name, this.color, this.token);

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          width: 80,
          height: 60,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(token.radius.md),
            border: Border.all(color: const Color(0xFFE0E0E0)),
          ),
        ),
        const SizedBox(height: 4),
        BTechTypography(
          text: name,
          variant: BTechTypographyVariant.caption,
        ),
      ],
    );
  }
}
