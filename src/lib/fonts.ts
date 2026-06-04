import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';

import { fontFamily } from '@theme/fonts';

/** Font files to load via expo-font — keys must match theme/fonts.ts names. */
export const poppinsFontMap = {
  [fontFamily.regular]: Poppins_400Regular,
  [fontFamily.medium]: Poppins_500Medium,
  [fontFamily.semibold]: Poppins_600SemiBold,
  [fontFamily.bold]: Poppins_700Bold,
} as const;
