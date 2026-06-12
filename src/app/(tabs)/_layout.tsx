import { Tabs } from "expo-router";
import { Animated, Dimensions, Platform, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const PURPLE = colors.primary.purple;
const INACTIVE = "#9CA3AF";
const TAB_BAR_BG = "#FFFFFF";
const ICON_SIZE = 22;
const CIRCLE_SIZE = 46;
const CIRCLE_RADIUS = CIRCLE_SIZE / 2;

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

interface TabConfig {
  name: string;
  label: string;
  icon: IoniconName;
  iconActive: IoniconName;
}

const TABS: TabConfig[] = [
  {
    name: "index",
    label: "Home",
    icon: "home-outline",
    iconActive: "home",
  },
  {
    name: "learn",
    label: "Learn",
    icon: "book-outline",
    iconActive: "book",
  },
  {
    name: "ai-teacher",
    label: "AI Teacher",
    icon: "sparkles-outline",
    iconActive: "sparkles",
  },
  {
    name: "chat",
    label: "Chat",
    icon: "chatbubble-outline",
    iconActive: "chatbubble",
  },
  {
    name: "profile",
    label: "Profile",
    icon: "person-outline",
    iconActive: "person",
  },
];

function TabIcon({
  focused,
  icon,
  iconActive,
  size,
}: {
  focused: boolean;
  icon: IoniconName;
  iconActive: IoniconName;
  size: number;
}) {
  return (
    <View style={styles.iconWrapper}>
      <Ionicons name={focused ? iconActive : icon} size={ICON_SIZE} color={focused ? "#FFFFFF" : INACTIVE} />
    </View>
  );
}

export default function TabLayout() {
  const tabWidth = SCREEN_WIDTH / TABS.length;
  const indicatorTranslateX = useRef(new Animated.Value(0)).current;
  const scaleValues = useRef(TABS.map(() => new Animated.Value(0))).current;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: PURPLE,
        tabBarInactiveTintColor: INACTIVE,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      {TABS.map((tab, index) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.label,
            tabBarIcon: ({ focused, color, size }) => (
              <TabIcon focused={focused} icon={tab.icon} iconActive={tab.iconActive} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

function useRef<T>(initialValue: T): { current: T } {
  return { current: initialValue };
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: TAB_BAR_BG,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E5E7EB",
    height: Platform.OS === "ios" ? 84 : 64,
    paddingBottom: Platform.OS === "ios" ? 24 : 8,
    paddingTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 12,
  },
  tabItem: {
    paddingTop: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: -0.1,
    marginTop: 2,
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_RADIUS,
    overflow: "hidden",
    position: "relative",
  },
});
