import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Alert,
  BackHandler,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { LESSONS } from "@/data/lessons";
import { LANGUAGES } from "@/data/languages";
import { useUser } from "@clerk/clerk-expo";
import {
  StreamVideo,
  StreamVideoClient,
  User as StreamUser,
  Call as StreamCall,
  useCallStateHooks,
} from "@stream-io/video-react-native-sdk";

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

type CallState = "idle" | "loading" | "connecting" | "joined" | "ended" | "error";

export default function AITeacherCallScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: clerkUser } = useUser();

  const [callState, setCallState] = useState<CallState>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [streamApiKey, setStreamApiKey] = useState<string | null>(null);
  const [streamToken, setStreamToken] = useState<string | null>(null);
  const [streamUserId, setStreamUserId] = useState<string | null>(null);
  const [joinedClient, setJoinedClient] = useState<StreamVideoClient | null>(null);
  const [joinedCall, setJoinedCall] = useState<StreamCall | null>(null);

  const clientRef = useRef<StreamVideoClient | null>(null);
  const callRef = useRef<StreamCall | null>(null);

  const lesson = LESSONS.find((l) => l.id === id);
  const language = lesson
    ? LANGUAGES.find((l) => l.code === lesson.unitId.split("-")[0])
    : null;

  // Handle back button on Android to prevent accidental exit
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (callState === "joined") {
          Alert.alert("End Call", "Are you sure you want to end the call?", [
            { text: "Cancel", style: "cancel" },
            { text: "End", style: "destructive", onPress: () => {
              if (callRef.current) callRef.current.leave();
              if (clientRef.current) clientRef.current.disconnectUser();
              setCallState("ended");
              router.back();
            }},
          ]);
          return true;
        }
        return false;
      };

      BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => BackHandler.removeEventListener("hardwareBackPress", onBackPress);
    }, [callState, router])
  );

  // Initialize Stream token on mount
  useEffect(() => {
    if (!id || !clerkUser) return;

    let mounted = true;
    const timer = setTimeout(async () => {
      if (!mounted) {
        if (clientRef.current) {
          try {
            await clientRef.current.disconnectUser();
          } catch {}
        }
        return;
      }

      try {
        setCallState("loading");
        const response = await getStreamToken(clerkUser.id);

        if (!mounted) return;

        setStreamApiKey(response.apiKey);
        setStreamToken(response.token);
        setStreamUserId(response.userId);
        setCallState("idle");
      } catch (err) {
        if (!mounted) return;
        setErrorMsg("Failed to initialize call");
        setCallState("error");
        console.error(err);
      }
    }, 50);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, clerkUser?.id]); // clerkUser object itself doesn't change, only its nested values

  const startCall = useCallback(async () => {
    if (!streamApiKey || !streamToken || !streamUserId || !id) return;

    try {
      setCallState("connecting");

      const streamUser: StreamUser = {
        id: streamUserId,
        name: clerkUser?.fullName || `Learner ${streamUserId}`,
        image: clerkUser?.imageUrl || undefined,
      };

      const client = StreamVideoClient.getOrCreateInstance({
        apiKey: streamApiKey,
        user: streamUser,
        token: streamToken,
      });

      clientRef.current = client;

      const call = client.call("audio_room", id);
      callRef.current = call;

      await call.join({ create: true });
      setCallState("joined");
      setJoinedClient(client);
      setJoinedCall(call);
    } catch (err) {
      setErrorMsg("Failed to join call");
      setCallState("error");
      console.error(err);
    }
  }, [id, streamApiKey, streamToken, streamUserId, clerkUser]);

  const handleRetry = useCallback(() => {
    setErrorMsg(null);
    if (streamApiKey && streamToken && streamUserId) {
      startCall();
    } else {
      setCallState("loading");
    }
  }, [streamApiKey, streamToken, streamUserId, startCall]);

  // Render joined call UI within Stream context
  if (callState === "joined" && joinedClient && joinedCall) {
    return (
      <StreamVideo client={joinedClient}>
        <StreamCall call={joinedCall}>
          <AudioCallUI
            lesson={lesson!}
            language={language!}
            onEndCall={async () => {
              if (callRef.current) {
                try {
                  await callRef.current.leave();
                } catch (err) {
                  console.error("Error leaving call:", err);
                }
              }
              if (clientRef.current) {
                try {
                  await clientRef.current.disconnectUser();
                } catch (err) {
                  console.error("Error disconnecting:", err);
                }
              }
              setCallState("ended");
              router.back();
            }}
          />
        </StreamCall>
      </StreamVideo>
    );
  }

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
              <Text style={styles.onlineText}>
                {callState === "loading" ? "Preparing..." :
                 callState === "connecting" ? "Connecting..." :
                 callState === "error" ? "Error" : "Online"}
              </Text>
            </View>
          </View>
        </View>

        {/* Right pill buttons */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.pillBtn} activeOpacity={0.75} disabled>
            <Ionicons name="videocam" size={18} color={INK} />
          </TouchableOpacity>
          <View style={styles.pillBtnStreak}>
            <Text style={styles.streakNum}>12</Text>
          </View>
          <TouchableOpacity style={styles.pillBtn} activeOpacity={0.75} disabled>
            <Ionicons name="notifications-outline" size={18} color={INK} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Page background ─────────────────────────────────────────────── */}
      <View style={styles.page}>
        {/* States */}
        {callState === "loading" && (
          <View style={styles.stateOverlay}>
            <ActivityIndicator size="large" color={PURPLE} />
            <Text style={styles.stateText}>Preparing audio session...</Text>
          </View>
        )}

        {callState === "connecting" && (
          <View style={styles.stateOverlay}>
            <ActivityIndicator size="large" color={PURPLE} />
            <Text style={styles.stateText}>Joining call...</Text>
          </View>
        )}

        {callState === "error" && (
          <View style={styles.errorOverlay}>
            <Ionicons name="alert-circle" size={48} color={RED} />
            <Text style={styles.errorText}>{errorMsg}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={handleRetry}>
              <Text style={styles.retryBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Video card ──────────────────────────────────────────────────── */}
        <View style={styles.videoCard}>
          <View style={styles.foxPlaceholder}>
            <Ionicons name="musical-notes" size={56} color="rgba(255,255,255,0.3)" />
          </View>

          {/* Audio indicator */}
          <View style={styles.audioIndicator}>
            <Ionicons name="mic" size={20} color={WHITE} />
          </View>

          {/* Speech bubble */}
          <View style={styles.bubbleWrapper}>
            <View style={styles.bubble}>
              <View style={styles.bubbleTextCol}>
                <Text style={styles.bubbleSpanish}>¡Hola!</Text>
                <Text style={styles.bubbleEnglish}>
                  {lesson.aiTeacherPrompt.introMessage.split(" ").slice(0, 4).join(" ")}...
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
            icon="mic"
            label="Mute"
            onPress={() => {}}
            disabled
          />
          <CallButton
            icon="call"
            label={callState === "error" ? "Retry" : "Start Call"}
            onPress={callState === "error" ? handleRetry : startCall}
            danger={callState === "error"}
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

// Audio Call UI Component (when joined)
function AudioCallUI({
  lesson,
  language,
  onEndCall,
}: {
  lesson: (typeof LESSONS)[number];
  language: (typeof LANGUAGES)[number];
  onEndCall: () => void;
}) {
  const { useMicrophoneState, useParticipantCount } = useCallStateHooks();
  const { microphone, isMute } = useMicrophoneState();
  const participantCount = useParticipantCount();

  return (
    <SafeAreaView style={audioStyles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={PURPLE} />

      {/* Header */}
      <View style={audioStyles.header}>
        <View style={audioStyles.headerMeta}>
          <Text style={audioStyles.headerTitle}>AI Teacher • {language.name}</Text>
          <View style={audioStyles.participantsRow}>
            <View style={audioStyles.greenDot} />
            <Text style={audioStyles.participantsText}>
              {participantCount} {participantCount === 1 ? "person" : "people"} in call
            </Text>
          </View>
        </View>
      </View>

      {/* Audio visualization */}
      <View style={audioStyles.audioVisualContainer}>
        <View style={audioStyles.audioVisual}>
          <Ionicons name="musical-notes" size={64} color="rgba(255,255,255,0.3)" />
        </View>
        <Text style={audioStyles.statusText}>Connected to audio lesson</Text>
      </View>

      {/* Lesson context at bottom */}
      <View style={audioStyles.bottomSheet}>
        <Text style={audioStyles.bottomTitle}>{lesson.title}</Text>
        <Text style={audioStyles.bottomSubtitle}>Speaking with your AI teacher</Text>

        {/* Controls */}
        <View style={audioStyles.controls}>
          <CallButton
            icon={isMute ? "mic-off" : "mic"}
            label={isMute ? "Unmute" : "Mute"}
            onPress={() => microphone.toggle()}
            active={!isMute}
          />
          <CallButton
            icon="call"
            label="End"
            onPress={onEndCall}
            danger
          />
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
  disabled = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  danger?: boolean;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.ctrlItem}
      onPress={onPress}
      activeOpacity={0.75}
      disabled={disabled}
    >
      <View
        style={[
          styles.ctrlCircle,
          danger && styles.ctrlCircleDanger,
          active && styles.ctrlCircleActive,
          disabled && styles.ctrlCircleDisabled,
        ]}
      >
        <Ionicons
          name={icon}
          size={26}
          color={danger ? WHITE : active ? PURPLE : disabled ? MUTED : INK}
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

// Get Stream token from API
async function getStreamToken(userId: string): Promise<{ apiKey: string; userId: string; token: string }> {
  const response = await fetch("/api/stream/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  if (!response.ok) {
    throw new Error("Failed to get Stream token");
  }

  return response.json();
}

// Audio call styles
const audioStyles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: PURPLE,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerMeta: {
    gap: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: WHITE,
  },
  participantsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN_DOT,
  },
  participantsText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  audioVisualContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  audioVisual: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  statusText: {
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
  },
  bottomSheet: {
    backgroundColor: WHITE,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    alignItems: "center",
    gap: 16,
  },
  bottomTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: INK,
    textAlign: "center",
  },
  bottomSubtitle: {
    fontSize: 15,
    color: MUTED,
    fontWeight: "500",
  },
  controls: {
    flexDirection: "row",
    gap: 40,
    marginTop: 20,
  },
  ctrlItem: {
    alignItems: "center",
    gap: 8,
  },
  ctrlCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
  },
  ctrlCircleDanger: {
    backgroundColor: RED,
  },
  ctrlCircleActive: {
    backgroundColor: WHITE,
    borderWidth: 2,
    borderColor: PURPLE,
  },
  ctrlLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: INK,
  },
  ctrlLabelDanger: {
    color: RED,
  },
});

// Main screen styles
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

  // ── States
  stateOverlay: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 40,
  },
  errorOverlay: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 40,
  },
  stateText: {
    fontSize: 15,
    fontWeight: "600",
    color: INK,
  },
  errorText: {
    fontSize: 15,
    fontWeight: "600",
    color: RED,
    textAlign: "center",
  },
  retryBtn: {
    backgroundColor: RED,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 8,
  },
  retryBtnText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "600",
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
  foxPlaceholder: {
    width: "100%",
    height: "100%",
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: VIDEO_BG,
  },
  audioIndicator: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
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
  ctrlCircleDisabled: {
    opacity: 0.5,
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