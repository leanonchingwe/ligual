import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@clerk/expo";
import { useLanguageStore } from "@/store/language-store";
import { useProgressStore } from "@/store/progress-store";
import { LANGUAGES } from "@/data/languages";
import { LESSONS } from "@/data/lessons";
import { UNITS } from "@/data/units";
import { images } from "@/constants/images";

const PURPLE = "#6C63FF";
const ORANGE = "#FF9500";
const ORANGE_TRACK = "#FFE0B2";
const CREAM = "#FFF5EC";
const SAGE = "#EDF5ED";
const WHITE = "#FFFFFF";
const INK = "#1A1A2E";
const MUTED = "#9CA3AF";
const MUTED_DARK = "#6B7280";
const BORDER = "#F0F0F0";

export default function HomeTabScreen() {
  const { isLoaded } = useAuth();
  const { selectedLanguageCode } = useLanguageStore();
  const { xp, streak, dailyGoal, completedLessons } = useProgressStore();

  if (!isLoaded) {
    return null;
  }

  const selectedLanguage = LANGUAGES.find(
    (lang) => lang.code === selectedLanguageCode
  );

  const unit = UNITS.find((u) => u.languageCode === selectedLanguageCode);

  const getCurrentLesson = () => {
    if (!unit) return null;
    const completedInUnit = completedLessons.filter((id) =>
      unit.lessonIds.includes(id)
    ).length;
    const nextLessonIndex = completedInUnit;
    const nextLessonId = unit.lessonIds[nextLessonIndex];
    return LESSONS.find((l) => l.id === nextLessonId);
  };

  const currentLesson = getCurrentLesson();

  const getUnitProgress = () => {
    if (!unit) return { current: 0, total: 0 };
    const completed = completedLessons.filter((id) =>
      unit.lessonIds.includes(id)
    ).length;
    return { current: completed, total: unit.lessonIds.length };
  };

  const unitProgress = getUnitProgress();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={WHITE} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {selectedLanguage && (
              <Image
                source={{ uri: selectedLanguage.flag }}
                style={styles.flagAvatar}
              />
            )}
            <Text style={styles.greeting}>
              Hola, Alex!{"  "}
              <Text style={styles.wave}>👋</Text>
            </Text>
          </View>
          <View style={styles.headerRight}>
            <Ionicons name="flame" size={22} color={ORANGE} />
            <Text style={styles.streakCount}>{streak}</Text>
            <TouchableOpacity style={styles.bellBtn} activeOpacity={0.7}>
              <Ionicons
                name="notifications-outline"
                size={24}
                color={INK}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Daily goal card ──────────────────────────────────────────────── */}
        <View style={styles.goalCard}>
          <View style={styles.goalContent}>
            <Text style={styles.goalLabel}>Daily goal</Text>
            <View style={styles.goalXPRow}>
              <Text style={styles.goalXPCurrent}>{xp}</Text>
              <Text style={styles.goalXPTotal}> / {dailyGoal} XP</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${(xp / dailyGoal) * 100}%` }]}
              />
            </View>
          </View>
          <View style={styles.chestWrapper}>
            <Image
              source={images.treasure}
              style={styles.chestImg}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* ── Continue learning card ───────────────────────────────────────── */}
        <View style={styles.continueCard}>
          <View style={styles.cathedralWrapper}>
            <Image
              source={images.palace}
              style={styles.cathedralImg}
              resizeMode="contain"
            />
          </View>

          <View style={styles.continueContent}>
            <Text style={styles.continueEyebrow}>Continue learning</Text>
            <Text style={styles.continueLang}>
              {selectedLanguage?.name || "Spanish"}
            </Text>
            <Text style={styles.continueUnit}>
              A1 · Unit {unitProgress.current + 1}
            </Text>
            <TouchableOpacity style={styles.continueBtn} activeOpacity={0.85}>
              <Text style={styles.continueBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Today's plan ─────────────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s plan</Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.planCard}>
          <TaskRow
            iconBg="#6C63FF"
            iconName="book"
            title="Lesson"
            subtitle={currentLesson?.title || "At the café"}
            done={!!currentLesson && completedLessons.includes(currentLesson.id)}
            isLast={false}
          />
          <TaskRow
            iconBg="#5B8DEF"
            iconName="headset"
            title="AI Conversation"
            subtitle="Talk about your day"
            done={false}
            isLast={false}
          />
          <TaskRow
            iconBg="#EF5B5B"
            iconName="chatbubbles"
            title="New words"
            subtitle="10 words"
            done={false}
            isLast={true}
          />
        </View>

        {/* ── Next up card ─────────────────────────────────────────────────── */}
        <View style={styles.nextUpCard}>
          <View style={styles.nextUpLeft}>
            <Text style={styles.nextUpEyebrow}>Next up</Text>
            <Text style={styles.nextUpTitle}>AI Video Call</Text>
            <Text style={styles.nextUpSubtitle}>Practice speaking</Text>
          </View>
          <View style={styles.nextUpRight}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={28} color={MUTED} />
            </View>
            <TouchableOpacity style={styles.videoBtn} activeOpacity={0.85}>
              <Ionicons name="videocam" size={20} color={WHITE} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TaskRow({
  iconBg,
  iconName,
  title,
  subtitle,
  done,
  isLast,
}: {
  iconBg: string;
  iconName: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  subtitle: string;
  done: boolean;
  isLast: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.taskRow, !isLast && styles.taskRowBorder]}
      activeOpacity={0.7}
    >
      <View style={[styles.taskIconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={iconName} size={20} color={WHITE} />
      </View>

      <View style={styles.taskText}>
        <Text style={styles.taskTitle}>{title}</Text>
        <Text style={styles.taskSubtitle}>{subtitle}</Text>
      </View>

      {done ? (
        <View style={styles.doneCircle}>
          <Ionicons name="checkmark" size={14} color={WHITE} />
        </View>
      ) : (
        <View style={styles.emptyCircle} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: WHITE,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  flagAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
  },
  greeting: {
    fontSize: 18,
    fontWeight: "700",
    color: INK,
    letterSpacing: -0.4,
  },
  wave: {
    fontSize: 18,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  streakCount: {
    fontSize: 16,
    fontWeight: "700",
    color: INK,
    marginRight: 10,
  },
  bellBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  goalCard: {
    backgroundColor: CREAM,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 112,
  },
  goalContent: {
    flex: 1,
    gap: 6,
  },
  goalLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: MUTED_DARK,
    letterSpacing: -0.1,
  },
  goalXPRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  goalXPCurrent: {
    fontSize: 36,
    fontWeight: "800",
    color: INK,
    letterSpacing: -1,
    lineHeight: 42,
  },
  goalXPTotal: {
    fontSize: 16,
    fontWeight: "500",
    color: MUTED_DARK,
    marginLeft: 2,
  },
  progressTrack: {
    height: 8,
    backgroundColor: ORANGE_TRACK,
    borderRadius: 4,
    marginTop: 4,
    width: "85%",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: ORANGE,
    borderRadius: 4,
  },
  chestWrapper: {
    width: 88,
    height: 88,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  chestImg: {
    width: 88,
    height: 88,
  },

  continueCard: {
    backgroundColor: PURPLE,
    borderRadius: 20,
    height: 176,
    overflow: "hidden",
    position: "relative",
  },
  cathedralWrapper: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 160,
    height: 160,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  cathedralImg: {
    width: 160,
    height: 160,
  },
  continueContent: {
    position: "absolute",
    left: 20,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    gap: 2,
  },
  continueEyebrow: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255,255,255,0.75)",
    marginBottom: 2,
  },
  continueLang: {
    fontSize: 30,
    fontWeight: "800",
    color: WHITE,
    letterSpacing: -0.8,
    lineHeight: 36,
  },
  continueUnit: {
    fontSize: 14,
    fontWeight: "500",
    color: "rgba(255,255,255,0.80)",
    marginBottom: 14,
  },
  continueBtn: {
    backgroundColor: WHITE,
    borderRadius: 50,
    paddingHorizontal: 22,
    paddingVertical: 10,
    alignSelf: "flex-start",
  },
  continueBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: PURPLE,
    letterSpacing: -0.2,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: -4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: INK,
    letterSpacing: -0.3,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: "600",
    color: PURPLE,
  },

  planCard: {
    backgroundColor: WHITE,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: "hidden",
    paddingHorizontal: 4,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 14,
  },
  taskRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EEEEEE",
  },
  taskIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  taskText: {
    flex: 1,
    gap: 2,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: INK,
    letterSpacing: -0.2,
  },
  taskSubtitle: {
    fontSize: 13,
    color: MUTED_DARK,
    fontWeight: "400",
  },
  doneCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  emptyCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#D1D5DB",
    flexShrink: 0,
  },

  nextUpCard: {
    backgroundColor: SAGE,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 96,
  },
  nextUpLeft: {
    flex: 1,
    gap: 2,
  },
  nextUpEyebrow: {
    fontSize: 12,
    fontWeight: "500",
    color: MUTED_DARK,
    marginBottom: 2,
  },
  nextUpTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: INK,
    letterSpacing: -0.4,
  },
  nextUpSubtitle: {
    fontSize: 13,
    color: MUTED_DARK,
    fontWeight: "400",
  },
  nextUpRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  videoBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#34C759",
    alignItems: "center",
    justifyContent: "center",
  },
});