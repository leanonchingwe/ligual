import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { LANGUAGES } from "@/data/languages";
import { images } from "@/constants/images";
import { useLanguageStore } from "@/store/language-store";
import { colors } from "@/constants/theme";

export default function LanguageSelectionScreen() {
  const router = useRouter();
  const { setSelectedLanguageCode } = useLanguageStore();
  const [search, setSearch] = useState("");
  const [selectedCode, setSelectedCode] = useState("es");

  const filtered = LANGUAGES.filter((lang) =>
    lang.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleConfirm = () => {
    setSelectedLanguageCode(selectedCode);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose a language</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search */}
        <View style={styles.searchWrapper}>
          <Ionicons
            name="search"
            size={18}
            color="#9CA3AF"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search languages"
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Popular Section */}
        <Text style={styles.sectionLabel}>Popular</Text>

        <View style={styles.listContainer}>
          {filtered.map((lang, index) => {
            const isSelected = lang.code === selectedCode;
            const isLast = index === filtered.length - 1;

            return (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageRow,
                  isSelected && styles.languageRowSelected,
                  !isLast && styles.languageRowBorder,
                ]}
                onPress={() => setSelectedCode(lang.code)}
                activeOpacity={0.7}
              >
                <Image
                  source={{ uri: lang.flag }}
                  style={styles.flag}
                  resizeMode="cover"
                />
                <View style={styles.languageInfo}>
                  <Text style={styles.languageName}>{lang.name}</Text>
                  <Text style={styles.learnerCount}>
                    {lang.learners} learners
                  </Text>
                </View>
                {isSelected ? (
                  <View style={styles.checkCircle}>
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  </View>
                ) : (
                  <Ionicons name="chevron-forward" size={18} color="#C4C4C4" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Confirmation Button */}
        <TouchableOpacity style={styles.confirmButton} activeOpacity={0.8} onPress={handleConfirm}>
          <Text style={styles.confirmText}>I&apos;m ready</Text>
        </TouchableOpacity>

        {/* Bottom Earth Illustration */}
        <View style={styles.illustrationContainer}>
          <Image
            source={images.earth}
            style={styles.earthImage}
            resizeMode="contain"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const PURPLE = "#6C63FF";
const PURPLE_LIGHT = "#F0EFFF";

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1A1A2E",
    letterSpacing: -0.3,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },

  // Search
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F7",
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
    marginTop: 4,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#1A1A2E",
    padding: 0,
  },

  // Section label
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 12,
    letterSpacing: -0.2,
  },

  // Language list
  listContainer: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    marginBottom: 16,
  },
  languageRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: "#FFFFFF",
  },
  languageRowSelected: {
    backgroundColor: PURPLE_LIGHT,
    borderWidth: 1.5,
    borderColor: PURPLE,
    borderRadius: 14,
    marginBottom: 2,
  },
  languageRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EBEBEB",
  },
  flag: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 14,
    backgroundColor: "#F0F0F0",
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A2E",
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  learnerCount: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "400",
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
  },

  // Confirmation button
  confirmButton: {
    backgroundColor: colors.primary.purple,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  confirmText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },

  // Illustration
  illustrationContainer: {
    height: 120,
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  earthImage: {
    width: "100%",
    height: 140,
  },
});
