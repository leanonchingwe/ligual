import { colors } from '@/constants/theme';
import '../../global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useColorScheme, Text, View } from 'react-native';




export default function TabLayout() {
  const colorScheme = useColorScheme();




  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View className="screen font-sans">
        <View className="screen flex-1 items-center justify-center px-6">
          <Text className="text__brand mb-2">lingua</Text>
          <Text className="text__h1 text-text-primary mb-1">Design System</Text>
          <Text className="text__body-md text-text-secondary text-center mb-6">
            Poppins typography, Lingua colors, and NativeWind utilities are ready.
          </Text>
          <View className="flex-row gap-2">
            <View className="size-10 rounded-full bg-lingua-purple" />
            <View className="size-10 rounded-full bg-lingua-blue" />
            <View className="size-10 rounded-full bg-lingua-green" />
            <View className="size-10 rounded-full bg-streak" />
          </View>
          <Text className="text__caption text-text-secondary mt-4">
            Primary palette · {colors.primary.purple}
          </Text>
        </View>
      </View>
    </ThemeProvider>
  );
}
