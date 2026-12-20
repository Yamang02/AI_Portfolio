export const colors = {
  'bg-base': ['#FFFFFF', '#15191B'],
  'bg-subtle': ['#F2F4F5', '#22282B'],
  'bg-muted': ['#E3E8EA', '#2C3337'],
  'bg-surface-brand': ['#E8F1EB', '#1F2E25'],
  'bg-overlay': ['rgba(30,36,39,.32)', 'rgba(0,0,0,.56)'],
  'text-primary': ['#1E2427', '#E6EAEC'],
  'text-secondary': ['#586064', '#9AA4A8'],
  'text-muted': ['#9AA3A7', '#5C666A'],
  'text-on-action-primary': ['#FFFFFF', '#15191B'],
  'action-primary-default': ['#38684B', '#6FA884'],
  'border-strong': ['#1E2427', '#E6EAEC'],
  'border-default': ['#E3E8EA', '#2C3337'],
  'border-focus': ['#38684B', '#6FA884'],
  attention: ['#C2553F', '#E07A63'],
  featured: ['#F5B700', '#FFC933'],
  'featured-edge': ['#A87A00', '#7A5A00'],
  'on-featured': ['#1E2427', '#15191B'],
} as const satisfies Record<string, readonly [string, string]>;

export const typography = {
  'display-lg': ['36px', '1.25', '700'],
  'display-md': ['30px', '1', '600'],
  'heading-1': ['24px', '1.375', '700'],
  'heading-2': ['20px', '1.375', '700'],
  'heading-3': ['18px', '1.75', '600'],
  'body-lg': ['18px', '1.75', '400'],
  'body-md': ['16px', '1.75', '400'],
  'body-sm': ['14px', '1.5', '400'],
  caption: ['12px', '1.5', '400'],
} as const satisfies Record<string, readonly [string, string, string]>;

export const spaces = { 2: '8px', 3: '12px', 6: '24px', 8: '32px', 10: '40px', 11: '44px', 16: '64px' } as const;
