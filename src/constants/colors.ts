export const Colors = {
  // Primary colors
  primary: '#6366F1', // Indigo
  primaryDark: '#4F46E5',
  primaryLight: '#818CF8',

  // Status colors
  success: '#10B981', // Green
  warning: '#F59E0B', // Yellow
  error: '#EF4444', // Red
  info: '#3B82F6', // Blue

  // Neutral colors
  background: '#FFFFFF',
  backgroundDark: '#111827',
  surface: '#F9FAFB',
  surfaceDark: '#1F2937',
  
  text: '#111827',
  textSecondary: '#6B7280',
  textDark: '#F9FAFB',
  textSecondaryDark: '#9CA3AF',

  border: '#E5E7EB',
  borderDark: '#374151',

  // Course colors for timetable
  courseColors: [
    '#EF4444', // Red
    '#F59E0B', // Orange
    '#10B981', // Green
    '#3B82F6', // Blue
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#14B8A6', // Teal
    '#F97316', // Orange
  ],
};

export const getRandomCourseColor = (): string => {
  return Colors.courseColors[Math.floor(Math.random() * Colors.courseColors.length)];
};
