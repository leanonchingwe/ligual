import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useLanguageStore } from "@/store/language-store";
import { useProgressStore } from "@/store/progress-store";
import { UNITS } from "@/data/units";
import { LESSONS } from "@/data/lessons";

// ─── Tokens ───────────────────────────────────────────────────────────────────
const PURPLE = "#6C63FF";
const PURPLE_BG = "#F0EFFF";
const GREEN = "#34C759";
const INK = "#1A1A2E";
const MUTED = "#9CA3AF";
const MUTED_DARK = "#6B7280";
const WHITE = "#FFFFFF";
const CARD_BORDER = "#EBEBEB";
const { width: SCREEN_W } = Dimensions.get("window");
const HERO_HEIGHT = 220;

type LessonStatus = "completed" | "inprogress" | "locked";

interface Lesson {
  id: number;
  label: string;
  title: string;
  status: LessonStatus;
  sublabel?: string;
}

export default function LessonsScreen() {
  const router = useRouter();
  const { selectedLanguageCode } = useLanguageStore();
  const { completedLessons } = useProgressStore();
  const [activeTab, setActiveTab] = useState<"lessons" | "practice">("lessons");

  const languageCode = selectedLanguageCode || "es";
  const unit = UNITS.find((u) => u.languageCode === languageCode);

  const unitLessonIds = unit?.lessonIds || [];
  const unitLessons = unitLessonIds
    .map((id) => LESSONS.find((l) => l.id === id)!)
    .filter((l): l is (typeof LESSONS)[number] => l !== null);

  const completedCount = unitLessonIds.filter((id) =>
    completedLessons.includes(id)
  ).length;
  const nextIndex = completedCount;
  const totalLessons = unitLessonIds.length;

  const mappedLessons: Lesson[] = unitLessons.map((lesson, index) => {
    if (completedLessons.includes(lesson.id)) {
      return { id: index + 1, label: `Lesson ${index + 1}`, title: lesson.title, status: "completed" as LessonStatus };
    }
    if (index === nextIndex) {
      return { id: index + 1, label: `Lesson ${index + 1}`, title: lesson.title, status: "inprogress" as LessonStatus, sublabel: "In progress" };
    }
    return { id: index + 1, label: `Lesson ${index + 1}`, title: lesson.title, status: "locked" as LessonStatus, sublabel: `0 / ${totalLessons} lessons` };
  });

  const currentLesson = unitLessons[nextIndex];
  const unitTitle = currentLesson?.title || unit?.title || "Unit";
  const unitOrder = unit?.order || 1;

  const heroSource = currentLesson?.heroImage
    ? { uri: currentLesson.heroImage }
    : null;

  const handleLessonPress = (index: number) => {
    const lessonId = unitLessonIds[index];
    if (!lessonId || index > nextIndex) return;
    router.push(`/ai-teacher-call/${lessonId}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={WHITE} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ────────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={26} color={INK} />
          </TouchableOpacity>

          <View style={styles.headerMeta}>
            <Text style={styles.headerTitle}>{unitTitle}</Text>
            <Text style={styles.headerSub}>
              Unit {unitOrder} • {completedCount} / {totalLessons} lessons
            </Text>
          </View>

          <TouchableOpacity style={styles.bookmarkBtn} activeOpacity={0.7}>
            <Ionicons name="bookmark" size={24} color="#FF9500" />
          </TouchableOpacity>
        </View>

        {/* ── Hero image ────────────────────────────────────────────────── */}
        <View style={styles.heroWrapper}>
          {heroSource ? (
            <Image
              source={heroSource}
              style={styles.heroImg}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Ionicons name="image-outline" size={48} color="rgba(255,255,255,0.4)" />
            </View>
          )}

          {/* Tab switcher overlapping bottom of hero */}
          <View style={styles.tabSwitcher}>
            <TouchableOpacity
              style={styles.tabBtn}
              onPress={() => setActiveTab("lessons")}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "lessons" && styles.tabBtnTextActive,
                ]}
              >
                Lessons
              </Text>
              {activeTab === "lessons" && <View style={styles.tabIndicator} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tabBtn}
              onPress={() => setActiveTab("practice")}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === "practice" && styles.tabBtnTextActive,
                ]}
              >
                Practice
              </Text>
              {activeTab === "practice" && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Lesson list ───────────────────────────────────────────────── */}
        <View style={styles.lessonList}>
          {mappedLessons.map((lesson, index) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              onPress={() => handleLessonPress(index)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Lesson card ──────────────────────────────────────────────────────────────
function LessonCard({
  lesson,
  onPress,
}: {
  lesson: Lesson;
  onPress: () => void;
}) {
  const isCompleted = lesson.status === "completed";
  const isInProgress = lesson.status === "inprogress";
  const isLocked = lesson.status === "locked";

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isInProgress && styles.cardInProgress,
        isLocked && styles.cardLocked,
      ]}
      activeOpacity={isLocked ? 1 : 0.75}
      onPress={onPress}
      disabled={isLocked}
    >
      {/* Left content */}
      <View style={styles.cardContent}>
        <Text
          style={[
            styles.cardLabel,
            isInProgress && styles.cardLabelActive,
          ]}
        >
          {lesson.label}
        </Text>

        <Text
          style={[
            styles.cardTitle,
            isLocked && styles.cardTitleMuted,
          ]}
        >
          {lesson.title}
        </Text>

        {/* Sublabel row */}
        {lesson.sublabel && (
          <Text
            style={[
              styles.cardSublabel,
              isInProgress && styles.cardSublabelActive,
            ]}
          >
            {lesson.sublabel}
          </Text>
        )}
      </View>

      {/* Right status icon */}
      <View style={styles.cardIcon}>
        {isCompleted && (
          <View style={styles.completedCircle}>
            <Ionicons name="checkmark" size={16} color={WHITE} />
          </View>
        )}
        {isInProgress && (
          <View style={styles.inProgressIconBox}>
            <Ionicons name="game-controller" size={26} color={PURPLE} />
          </View>
        )}
        {isLocked && (
          <Ionicons name="lock-closed-outline" size={22} color={MUTED} />
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: WHITE,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // ── Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerMeta: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: INK,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    color: MUTED_DARK,
    fontWeight: "400",
  },
  bookmarkBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Hero
  heroWrapper: {
    width: SCREEN_W,
    height: HERO_HEIGHT + 32,
    position: "relative",
    marginBottom: 0,
  },
  heroImg: {
    width: SCREEN_W,
    height: HERO_HEIGHT,
    position: "absolute",
    top: 0,
    left: 0,
  },
  heroPlaceholder: {
    width: SCREEN_W,
    height: HERO_HEIGHT,
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#B8D4F0",
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Tab switcher (overlaps hero bottom)
  tabSwitcher: {
    position: "absolute",
    bottom: 0,
    left: 16,
    right: 16,
    height: 56,
    backgroundColor: WHITE,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "stretch",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    position: "relative",
    paddingBottom: 2,
  },
  tabBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: MUTED,
    letterSpacing: -0.2,
  },
  tabBtnTextActive: {
    color: PURPLE,
    fontWeight: "700",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 6,
    left: "25%",
    right: "25%",
    height: 2.5,
    backgroundColor: PURPLE,
    borderRadius: 2,
  },

  // ── Lesson list
  lessonList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 10,
  },

  // ── Lesson card base
  card: {
    backgroundColor: WHITE,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardInProgress: {
    backgroundColor: PURPLE_BG,
    borderColor: PURPLE,
  },
  cardLocked: {
    backgroundColor: WHITE,
    borderColor: CARD_BORDER,
    opacity: 0.85,
  },

  // ── Card text
  cardContent: {
    flex: 1,
    gap: 3,
    marginRight: 12,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: MUTED_DARK,
    letterSpacing: 0.1,
    marginBottom: 1,
  },
  cardLabelActive: {
    color: PURPLE,
    fontWeight: "700",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: INK,
    letterSpacing: -0.3,
  },
  cardTitleMuted: {
    color: INK,
  },
  cardSublabel: {
    fontSize: 12,
    color: MUTED_DARK,
    fontWeight: "400",
    marginTop: 2,
  },
  cardSublabelActive: {
    color: PURPLE,
    fontWeight: "600",
  },

  // ── Card icons
  cardIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
  },
  completedCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  inProgressIconBox: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
