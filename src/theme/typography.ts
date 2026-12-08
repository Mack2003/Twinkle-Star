export const FontFamily = {
  mogra: 'Mogra',
  lilitaOne: 'LilitaOne',
} as const;

export const Typography = {
  heroTitle: {
    fontFamily: FontFamily.mogra,
    fontSize: 32,
    lineHeight: 40,
  },
  title: {
    fontFamily: FontFamily.mogra,
    fontSize: 24,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: FontFamily.mogra,
    fontSize: 16,
    lineHeight: 22,
  },
  button: {
    fontFamily: FontFamily.mogra,
    fontSize: 20,
    lineHeight: 26,
  },
  body: {
    fontFamily: FontFamily.mogra,
    fontSize: 16,
    lineHeight: 22,
  },
} as const;
