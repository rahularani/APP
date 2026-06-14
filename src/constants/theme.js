/**
 * THEME CONFIGURATION
 * Imports from unified design system for consistency
 * Legacy export format maintained for backward compatibility
 */

import designSystem from './designSystem';

// Re-export design system themes with backward compatibility
export const lightTheme = designSystem.lightTheme;
export const darkTheme = designSystem.darkTheme;

// Re-export spacing, typography, and layout
export const spacing = designSystem.spacing;
export const borderRadius = designSystem.borderRadius;
export const fontSize = designSystem.typography.size;
export const fontWeight = designSystem.typography.weight;
export const layout = designSystem.layout;

// Export colors for direct access
export const colors = designSystem.colors;

// Export component styles
export const componentStyles = designSystem.componentStyles;
