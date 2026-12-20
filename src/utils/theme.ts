// Design tokens: soft pink · lavender · rose gold · cream · deep burgundy
export const colors = {
  blush: '#FBD3E0',
  pink: '#F7C6D4',
  hotPink: '#E86A92',
  lavender: '#E4D6F7',
  lilac: '#B39DDB',
  roseGold: '#B76E79',
  roseGoldLight: '#E8B4B8',
  cream: '#FFF8F1',
  ivory: '#FFFDF8',
  burgundy: '#6D1230',
  burgundyDeep: '#4A0D22',
  gold: '#D4A373',
  goldBright: '#F6D365',
  text: '#5A0F28',
  textSoft: 'rgba(90,15,40,0.68)',
  textFaint: 'rgba(90,15,40,0.45)',
  glass: 'rgba(255,255,255,0.52)',
  glassStrong: 'rgba(255,255,255,0.78)',
  glassBorder: 'rgba(255,255,255,0.9)',
  success: '#2E7D5B',
  danger: '#C62828',
  white: '#FFFFFF',
};

export const gradients = {
  background: ['#FBD3E0', '#EBDDF8', '#FFF5EE'] as const,
  night: ['#2A0815', '#4A0D22', '#6D1230'] as const,
  button: ['#6D1230', '#B76E79'] as const,
  roseGold: ['#E8B4B8', '#B76E79'] as const,
  gold: ['#F6D365', '#D4A373'] as const,
  lavender: ['#E4D6F7', '#B39DDB'] as const,
  blush: ['#FFE4EC', '#F7C6D4'] as const,
};

export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  displayItalic: 'PlayfairDisplay_600SemiBold_Italic',
  body: 'Nunito_400Regular',
  semi: 'Nunito_600SemiBold',
  bold: 'Nunito_800ExtraBold',
  script: 'GreatVibes_400Regular',
};

export const radius = { sm: 12, md: 18, lg: 24, xl: 32, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const shadow = {
  shadowColor: '#6D1230',
  shadowOpacity: 0.16,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
};
