import { useState } from "react";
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
import { useRouter, useLocalSearchParams } from "expo-router";
import { useProgressStore } from "@/store/progress-store";
import { LESSONS } from "@/data/lessons";

const PURPLE = "#6C63FF";
const PURPLE_BG = "#F0EFFF";
const GREEN = "#34C759";
const INK = "#1A1A2E";
const MUTED = "#9CA3AF";
const MUTED_DARK = "#6B7280";
const WHITE = "#FFFFFF";
const CARD_BORDER = "#EBEBEB";
const { width: SCREEN_W } = Dimensions.get("window");
const HERO_HEIGHT = 180;

type LessonMode = "video" | "audio";

export default function LessonDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { completedLessons } = useProgressStore();
  const [activeTab, setActiveTab] = useState<"lessons" | "practice">("lessons");
  const [selectedMode, setSelectedMode] = useState<LessonMode>("video");

  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: WHITE, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: INK }}>Lesson not found</Text>
      </SafeAreaView>
    );
  }

  const isCompleted = completedLessons.includes(lesson.id);
  const heroSource = lesson.heroImage ? { uri: lesson.heroImage } : null;

  const handleStart = () => {
    router.push(`/ai-teacher-call/${lesson.id}?mode=${selectedMode}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroWrapper}>
          {heroSource ? (
            <Image source={heroSource} style={styles.heroImg} resizeMode="cover" />
          ) : (
            <View style={styles.heroFallback}>
              <Text style={styles.heroEmoji}>{lesson.icon}</Text>
            </View>
          )}

          <View style={styles.heroGradient} />

          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={26} color={WHITE} />
          </TouchableOpacity>

          <View style={styles.badge}>
            <View style={styles.badgeInner}>
              <Ionicons name="book" size={14} color={PURPLE} />
              <Text style={styles.badgeText}>{lesson.xpReward} XP</Text>
            </View>
          </View>

          <View style={styles.heroTextBlock}>
            <Text style={styles.heroTitle}>{lesson.title}</Text>
            <Text style={styles.heroDescription}>{lesson.description}</Text>
          </View>

          <View style={styles.tabSwitcher}>
            {(["lessons", "practice"] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={styles.tabBtn}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    activeTab === tab && styles.tabBtnTextActive,
                  ]}
                >
                  {tab === "lessons" ? "Lessons" : "Practice"}
                </Text>
                {activeTab === tab && <View style={styles.tabIndicator} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {activeTab === "lessons" ? (
          <LessonsDetailContent
            lesson={lesson}
            isCompleted={isCompleted}
            selectedMode={selectedMode}
            onModeChange={setSelectedMode}
            onStart={handleStart}
          />
        ) : (
          <PracticeContent lesson={lesson} isCompleted={isCompleted} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function LessonsDetailContent({
  lesson,
  isCompleted,
  selectedMode,
  onModeChange,
  onStart,
}: {
  lesson: (typeof LESSONS)[number];
  isCompleted: boolean;
  selectedMode: LessonMode;
  onModeChange: (mode: LessonMode) => void;
  onStart: () => void;
}) {
  return (
    <View style={styles.detailContent}>
      <View style={styles.goalCard}>
        <Text style={styles.goalCardTitle}>Goals</Text>
        {lesson.goals.map((goal, i) => (
          <View key={i} style={styles.goalRow}>
            <View style={styles.goalBullet} />
            <Text style={styles.goalText}>{goal.description}</Text>
            <Text style={styles.goalXP}>+{goal.xpReward} XP</Text>
          </View>
        ))}
      </View>

      {/* Mode selector */}
      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[
            styles.modeBtn,
            selectedMode === "video" && styles.modeBtnActive,
          ]}
          activeOpacity={0.75}
          onPress={() => onModeChange("video")}
        >
          <Ionicons
            name="videocam"
            size={20}
            color={selectedMode === "video" ? PURPLE : INK}
          />
          <Text
            style={[
              styles.modeBtnText,
              selectedMode === "video" && styles.modeBtnTextActive,
            ]}
          >
            Video
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modeBtn,
            selectedMode === "audio" && styles.modeBtnActive,
          ]}
          activeOpacity={0.75}
          onPress={() => onModeChange("audio")}
        >
          <Ionicons
            name="mic"
            size={20}
            color={selectedMode === "audio" ? PURPLE : INK}
          />
          <Text
            style={[
              styles.modeBtnText,
              selectedMode === "audio" && styles.modeBtnTextActive,
            ]}
          >
            Audio
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Vocabulary</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vocabScroll}>
        {lesson.vocabulary.map((item, i) => (
          <View key={i} style={styles.vocabCard}>
            <Text style={styles.vocabEmoji}>{item.emoji}</Text>
            <Text style={styles.vocabWord}>{item.word}</Text>
            <Text style={styles.vocabTrans}>{item.translation}</Text>
          </View>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Phrases</Text>
      {lesson.phrases.map((phrase, i) => (
        <View key={i} style={styles.phraseCard}>
          <Text style={styles.phraseText}>{phrase.text}</Text>
          <Text style={styles.phraseTranslation}>{phrase.translation}</Text>
          <Text style={styles.phrasePronunciation}>{phrase.pronunciation}</Text>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.startBtn, isCompleted && styles.startBtnDone]}
        activeOpacity={0.85}
        onPress={onStart}
      >
        <Ionicons
          name={isCompleted ? "checkmark-circle" : "play"}
          size={20}
          color={WHITE}
        />
        <Text style={styles.startBtnText}>
          {isCompleted
            ? "Completed"
            : selectedMode === "video"
            ? "Start Video Lesson"
            : "Start Audio Lesson"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function PracticeContent({
  lesson,
  isCompleted,
}: {
  lesson: (typeof LESSONS)[number];
  isCompleted: boolean;
}) {
  return (
    <View style={styles.detailContent}>
      <Text style={styles.sectionTitle}>Practice Activities</Text>
      {lesson.activities.map((activity, i) => (
        <View key={i} style={styles.activityCard}>
          <Text style={styles.activityTitle}>{activity.question}</Text>
          <Text style={styles.activityType}>{activity.type}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WHITE },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 48 },

  heroWrapper: { width: SCREEN_W, height: HERO_HEIGHT + 120, position: "relative" },
  heroImg: { width: SCREEN_W, height: HERO_HEIGHT, position: "absolute", top: 0, left: 0 },
  heroFallback: { width: SCREEN_W, height: HERO_HEIGHT, backgroundColor: "#B8D4F0", alignItems: "center", justifyContent: "center" },
  heroEmoji: { fontSize: 64 },
  heroGradient: { position: "absolute", top: 0, left: 0, right: 0, bottom: 60, backgroundColor: "rgba(26,26,46,0.35)" },
  backBtn: { position: "absolute", top: 12, left: 16, width: 36, height: 36, alignItems: "center", justifyContent: "center", zIndex: 10 },
  badge: { position: "absolute", top: 12, right: 16, zIndex: 10 },
  badgeInner: { backgroundColor: WHITE, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, flexDirection: "row", alignItems: "center", gap: 4 },
  badgeText: { fontSize: 13, fontWeight: "700", color: PURPLE },
  heroTextBlock: { position: "absolute", bottom: 76, left: 16, right: 16 },
  heroTitle: { fontSize: 26, fontWeight: "800", color: WHITE, letterSpacing: -0.6 },
  heroDescription: { fontSize: 14, color: "rgba(255,255,255,0.9)", marginTop: 4, lineHeight: 20 },

  tabSwitcher: { position: "absolute", bottom: 0, left: 16, right: 16, height: 56, backgroundColor: WHITE, borderRadius: 20, flexDirection: "row", alignItems: "stretch", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 6 },
  tabBtn: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 20, position: "relative", paddingBottom: 2 },
  tabBtnText: { fontSize: 15, fontWeight: "600", color: MUTED, letterSpacing: -0.2 },
  tabBtnTextActive: { color: PURPLE, fontWeight: "700" },
  tabIndicator: { position: "absolute", bottom: 6, left: "25%", right: "25%", height: 2.5, backgroundColor: PURPLE, borderRadius: 2 },

  detailContent: { paddingHorizontal: 16, paddingTop: 20, gap: 20 },

  modeSelector: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    backgroundColor: WHITE,
  },
  modeBtnActive: {
    backgroundColor: PURPLE_BG,
    borderColor: PURPLE,
  },
  modeBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: INK,
  },
  modeBtnTextActive: {
    color: PURPLE,
  },

  goalCard: { backgroundColor: PURPLE_BG, borderRadius: 16, padding: 16, gap: 10 },
  goalCardTitle: { fontSize: 15, fontWeight: "700", color: PURPLE, marginBottom: 2 },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  goalBullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: PURPLE },
  goalText: { flex: 1, fontSize: 14, color: INK, fontWeight: "500" },
  goalXP: { fontSize: 13, fontWeight: "700", color: PURPLE },

  sectionTitle: { fontSize: 18, fontWeight: "700", color: INK, letterSpacing: -0.3 },

  vocabScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  vocabCard: { backgroundColor: WHITE, borderWidth: 1.5, borderColor: CARD_BORDER, borderRadius: 16, width: 120, alignItems: "center", paddingVertical: 16, paddingHorizontal: 10, gap: 4, marginRight: 10 },
  vocabEmoji: { fontSize: 24, marginBottom: 4 },
  vocabWord: { fontSize: 14, fontWeight: "700", color: INK, letterSpacing: -0.2 },
  vocabTrans: { fontSize: 12, color: MUTED_DARK, fontWeight: "500" },

  phraseCard: { backgroundColor: "#F8F9FB", borderRadius: 14, padding: 16, gap: 4, borderWidth: 1, borderColor: "#EEEEEE" },
  phraseText: { fontSize: 16, fontWeight: "700", color: INK, letterSpacing: -0.3 },
  phraseTranslation: { fontSize: 14, color: MUTED_DARK, fontWeight: "500", marginTop: 2 },
  phrasePronunciation: { fontSize: 12, color: MUTED, fontStyle: "italic", marginTop: 2 },

  activityCard: { backgroundColor: WHITE, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 14, padding: 16 },
  activityTitle: { fontSize: 15, fontWeight: "600", color: INK },
  activityType: { fontSize: 12, color: PURPLE, fontWeight: "600", marginTop: 4, textTransform: "capitalize" },

  startBtn: { backgroundColor: PURPLE, borderRadius: 16, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 8 },
  startBtnDone: { backgroundColor: GREEN },
  startBtnText: { color: WHITE, fontSize: 16, fontWeight: "700", letterSpacing: -0.3 },
});