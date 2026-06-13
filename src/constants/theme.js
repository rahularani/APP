// Theme Configuration - Light and Dark mode support
export const lightTheme = {
  primary: '#DC2626',      // Red for emergency
  secondary: '#3B82F6',    // Blue
  success: '#10B981',      // Green
  warning: '#F59E0B',      // Orange
  danger: '#EF4444',       // Red
  
  background: '#FFFFFF',
  surface: '#F3F4F6',
  card: '#FFFFFF',
  
  text: '#111827',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  
  border: '#E5E7EB',
  divider: '#E5E7EB',
  
  statusBar: 'dark-content',
  
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  }
};

export const darkTheme = {
  primary: '#EF4444',      // Lighter red for dark mode
  secondary: '#60A5FA',    // Lighter blue
  success: '#34D399',      // Lighter green
  warning: '#FBBF24',      // Lighter orange
  danger: '#F87171',       // Lighter red
  
  background: '#111827',
  surface: '#1F2937',
  card: '#374151',
  
  text: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textLight: '#9CA3AF',
  
  border: '#374151',
  divider: '#4B5563',
  
  statusBar: 'light-content',
  
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  }
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};
