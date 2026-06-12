import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { LESSONS } from "@/data/lessons";
import { LANGUAGES } from "@/data/languages";

const PURPLE = "#6C63FF";
const RED = "#FF3B30";
const GREEN_DOT = "#34C759";
const GREEN_SCORE = "#34C759";
const BLUE_SCORE = "#4D88FF";
const INK = "#1A1A2E";
const MUTED = "#9CA3AF";
const WHITE = "#FFFFFF";
const PAGE_BG = "#F2F2F6";
const VIDEO_BG = "#C8B89A";

const { width: SCREEN_W } = Dimensions.get("window");
const VIDEO_H = SCREEN_W * 1.05;

export default function AITeacherCallScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [subtitlesOn, setSubtitlesOn] = useState(false);

  const lesson = LESSONS.find((l) => l.id === id);
  const language = lesson
    ? LANGUAGES.find((l) => l.code === lesson.unitId.split("-")[0])
    : null;

  if (!lesson || !language) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: WHITE, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: INK }}>Lesson not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={WHITE} />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={26} color={INK} />
          </TouchableOpacity>
          <View style={styles.headerMeta}>
            <Text style={styles.headerTitle}>AI Teacher</Text>
            <View style={styles.onlineRow}>
              <View style={styles.greenDot} />
              <Text style={styles.onlineText}>Online</Text>
            </View>
          </View>
        </View>

        {/* Right pill buttons */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.pillBtn} activeOpacity={0.75}>
            <Ionicons name="videocam" size={18} color={INK} />
          </TouchableOpacity>
          <View style={styles.pillBtnStreak}>
            <Text style={styles.streakNum}>12</Text>
          </View>
          <TouchableOpacity style={styles.pillBtn} activeOpacity={0.75}>
            <Ionicons name="notifications-outline" size={18} color={INK} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Page background ─────────────────────────────────────────────── */}
      <View style={styles.page}>

        {/* ── Video card ──────────────────────────────────────────────────── */}
        <View style={styles.videoCard}>
          <View style={styles.foxPlaceholder}>
            <Ionicons name="image-outline" size={56} color="rgba(255,255,255,0.3)" />
          </View>

          {/* User self-view — top right */}
          <View style={styles.selfView}>
            <View style={styles.selfViewPlaceholder}>
              <Ionicons name="person" size={28} color="rgba(255,255,255,0.5)" />
            </View>
          </View>

          {/* Speech bubble */}
          <View style={styles.bubbleWrapper}>
            <View style={styles.bubble}>
              <View style={styles.bubbleTextCol}>
                <Text style={styles.bubbleSpanish}>{lesson.aiTeacherPrompt.introMessage.split(" ").slice(0, 2).join(" ")}</Text>
                <Text style={styles.bubbleEnglish}>
                  {lesson.title}
                </Text>
              </View>
              <TouchableOpacity style={styles.speakerBtn} activeOpacity={0.7}>
                <Ionicons name="volume-high" size={22} color={PURPLE} />
              </TouchableOpacity>
            </View>
            <View style={styles.bubbleTail} />
          </View>
        </View>

        {/* ── Lesson info ───────────────────────────────────────────────── */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Language</Text>
            <Text style={styles.infoValue}>{language.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Title</Text>
            <Text style={styles.infoValue}>{lesson.title}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Goal</Text>
            <Text style={styles.infoValue}>{lesson.goals[0]?.description}</Text>
          </View>
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>Phrases</Text>
            {lesson.phrases.slice(0, 2).map((phrase, i) => (
              <View key={i} style={styles.phraseRow}>
                <Text style={styles.phrasePrimary}>{phrase.text}</Text>
                <Text style={styles.phraseSecondary}>{phrase.translation}</Text>
              </View>
            ))}
          </View>
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>Teacher context</Text>
            <Text style={styles.contextText}>{lesson.aiTeacherPrompt.topics.join(", ")}</Text>
          </View>
        </View>

        {/* ── Call controls ───────────────────────────────────────────────── */}
        <View style={styles.controls}>
          <CallButton
            icon={cameraOn ? "videocam" : "videocam-off"}
            label="Camera"
            onPress={() => setCameraOn((v) => !v)}
          />
          <CallButton
            icon={micOn ? "mic" : "mic-off"}
            label="Mic"
            onPress={() => setMicOn((v) => !v)}
          />
          <CallButton
            icon="language"
            label="Subtitles"
            onPress={() => setSubtitlesOn((v) => !v)}
            active={subtitlesOn}
          />
          <CallButton
            icon="call"
            label="End Call"
            onPress={() => router.back()}
            danger
          />
        </View>

        {/* ── Score card ──────────────────────────────────────────────────── */}
        <View style={styles.scoreCard}>
          <ScoreCol label="Speaking" score="Excellent" color={GREEN_SCORE} />
          <View style={styles.scoreDivider} />
          <ScoreCol label="Pronunciation" score="Great" color={BLUE_SCORE} />
          <View style={styles.scoreDivider} />
          <ScoreCol label="Grammar" score="Good" color={PURPLE} />
        </View>

      </View>
    </SafeAreaView>
  );
}

// ─── Call button ──────────────────────────────────────────────────────────────
function CallButton({
  icon,
  label,
  onPress,
  danger = false,
  active = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  danger?: boolean;
  active?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.ctrlItem}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View
        style={[
          styles.ctrlCircle,
          danger && styles.ctrlCircleDanger,
          active && styles.ctrlCircleActive,
        ]}
      >
        <Ionicons
          name={icon}
          size={26}
          color={danger ? WHITE : active ? PURPLE : INK}
        />
      </View>
      <Text style={[styles.ctrlLabel, danger && styles.ctrlLabelDanger]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Score column ─────────────────────────────────────────────────────────────
function ScoreCol({
  label,
  score,
  color,
}: {
  label: string;
  score: string;
  color: string;
}) {
  return (
    <View style={styles.scoreCol}>
      <Text style={styles.scoreLabel}>{label}</Text>
      <Text style={[styles.scoreValue, { color }]}>{score}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: WHITE,
  },

  // ── Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: WHITE,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerMeta: {
    gap: 2,
    marginLeft: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: INK,
    letterSpacing: -0.4,
  },
  onlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN_DOT,
  },
  onlineText: {
    fontSize: 13,
    color: GREEN_DOT,
    fontWeight: "500",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pillBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    backgroundColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
  },
  pillBtnStreak: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    backgroundColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
  },
  streakNum: {
    fontSize: 15,
    fontWeight: "700",
    color: INK,
  },

  // ── Page
  page: {
    flex: 1,
    backgroundColor: PAGE_BG,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },

  // ── Info card
  infoCard: {
    backgroundColor: WHITE,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "700",
    color: INK,
    maxWidth: "60%",
    textAlign: "right",
  },
  sectionBlock: {
    marginTop: 4,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  phraseRow: {
    gap: 2,
  },
  phrasePrimary: {
    fontSize: 15,
    fontWeight: "700",
    color: INK,
  },
  phraseSecondary: {
    fontSize: 13,
    fontWeight: "500",
    color: MUTED,
  },
  contextText: {
    fontSize: 14,
    fontWeight: "500",
    color: INK,
    lineHeight: 20,
  },

  // ── Video card
  videoCard: {
    width: "100%",
    height: VIDEO_H,
    borderRadius: 24,
    backgroundColor: VIDEO_BG,
    overflow: "hidden",
    position: "relative",
  },
  foxImg: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  foxPlaceholder: {
    width: "100%",
    height: "100%",
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: VIDEO_BG,
  },

  // Self-view pip
  selfView: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 100,
    height: 130,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 2.5,
    borderColor: WHITE,
    backgroundColor: "#5A5A6E",
  },
  selfViewImg: {
    width: "100%",
    height: "100%",
  },
  selfViewPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#5A5A6E",
  },

  // Speech bubble
  bubbleWrapper: {
    position: "absolute",
    bottom: 16,
    left: 14,
    right: 14,
  },
  bubble: {
    backgroundColor: WHITE,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 5,
  },
  bubbleTextCol: {
    flex: 1,
    gap: 4,
    marginRight: 12,
  },
  bubbleSpanish: {
    fontSize: 18,
    fontWeight: "800",
    color: INK,
    letterSpacing: -0.4,
  },
  bubbleEnglish: {
    fontSize: 16,
    fontWeight: "600",
    color: INK,
    letterSpacing: -0.3,
  },
  bubbleEmoji: {
    fontSize: 16,
  },
  speakerBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleTail: {
    width: 18,
    height: 10,
    backgroundColor: WHITE,
    alignSelf: "flex-start",
    marginLeft: 28,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },

  // ── Call controls
  controls: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "flex-start",
    paddingHorizontal: 8,
  },
  ctrlItem: {
    alignItems: "center",
    gap: 6,
    minWidth: 64,
  },
  ctrlCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  ctrlCircleDanger: {
    backgroundColor: RED,
  },
  ctrlCircleActive: {
    backgroundColor: "#EEF0FF",
  },
  ctrlLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: MUTED,
    textAlign: "center",
  },
  ctrlLabelDanger: {
    color: MUTED,
  },

  // ── Score card
  scoreCard: {
    backgroundColor: WHITE,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  scoreCol: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  scoreLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: INK,
    letterSpacing: -0.1,
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  scoreDivider: {
    width: 1,
    height: 36,
    backgroundColor: "#EBEBEB",
  },
});
