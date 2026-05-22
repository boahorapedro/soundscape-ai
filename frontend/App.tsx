import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSoundscape } from "./src/hooks/useSoundscape";
import { AppStatus } from "./src/types";

// ─── Constantes de Design ─────────────────────────────────────────────────────
const COLORS = {
  bg: "#0A0E1A",           // Azul-noite profundo
  surface: "#111827",      // Superfície de cards
  border: "#1E2D45",       // Bordas sutis
  accent: "#3B82F6",       // Azul elétrico
  accentGlow: "#60A5FA",   // Brilho do acento
  text: "#F1F5F9",         // Texto principal
  textMuted: "#64748B",    // Texto secundário
  success: "#10B981",      // Verde sucesso
  error: "#EF4444",        // Vermelho erro
  waveActive: "#3B82F6",
  waveIdle: "#1E2D45",
};

// ─── Componente: Ondas de Áudio Animadas ──────────────────────────────────────
function AudioWaves({ isPlaying }: { isPlaying: boolean }) {
  const bar0 = useRef(new Animated.Value(0.3)).current;
  const bar1 = useRef(new Animated.Value(0.3)).current;
  const bar2 = useRef(new Animated.Value(0.3)).current;
  const bar3 = useRef(new Animated.Value(0.3)).current;
  const bar4 = useRef(new Animated.Value(0.3)).current;
  const bars = [bar0, bar1, bar2, bar3, bar4];

  useEffect(() => {
    const animations = bars.map((bar, i) => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: 1,
            duration: 400 + i * 80,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(bar, {
            toValue: 0.2,
            duration: 400 + i * 80,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ])
      );
      return animation;
    });

    if (isPlaying) {
      // Inicia cada barra com um delay progressivo
      bars.forEach((_, i) => {
        setTimeout(() => animations[i].start(), i * 60);
      });
    } else {
      // Para as animações e reseta para altura mínima
      animations.forEach((a) => a.stop());
      bars.forEach((bar) => {
        Animated.timing(bar, {
          toValue: 0.3,
          duration: 300,
          useNativeDriver: false,
        }).start();
      });
    }

    return () => animations.forEach((a) => a.stop());
  }, [isPlaying]);

  return (
    <View style={styles.wavesContainer}>
      {bars.map((bar, i) => (
        <Animated.View
          key={i}
          style={[
            styles.waveBar,
            {
              transform: [{ scaleY: bar }],
              backgroundColor: isPlaying ? COLORS.waveActive : COLORS.waveIdle,
              opacity: isPlaying ? bar : 0.4,
            },
          ]}
        />
      ))}
    </View>
  );
}

// ─── Componente: Indicador de Status ─────────────────────────────────────────
function StatusIndicator({ status }: { status: AppStatus }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === "loading" || status === "locating") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [status]);

  const statusConfig: Record<
    AppStatus,
    { color: string; icon: string; label: string }
  > = {
    idle: { color: COLORS.textMuted, icon: "radio-outline", label: "Pronto" },
    locating: { color: COLORS.accent, icon: "location-outline", label: "Localizando..." },
    loading: { color: COLORS.accent, icon: "pulse-outline", label: "Gerando SoundScape..." },
    ready: { color: COLORS.success, icon: "checkmark-circle-outline", label: "SoundScape pronto" },
    playing: { color: COLORS.accentGlow, icon: "volume-high-outline", label: "Reproduzindo" },
    error: { color: COLORS.error, icon: "alert-circle-outline", label: "Erro" },
  };

  const config = statusConfig[status];

  return (
    <Animated.View
      style={[
        styles.statusBadge,
        { transform: [{ scale: pulseAnim }] },
        { borderColor: config.color + "40" },
      ]}
    >
      <Ionicons name={config.icon as any} size={14} color={config.color} />
      <Text style={[styles.statusLabel, { color: config.color }]}>
        {config.label}
      </Text>
    </Animated.View>
  );
}

// ─── Tela Principal ───────────────────────────────────────────────────────────
export default function App() {
  const {
    status,
    narration,
    errorMessage,
    location,
    generateSoundscape,
    togglePlayback,
    reset,
  } = useSoundscape();

  // Animação de entrada do botão principal
  const buttonScale = useRef(new Animated.Value(0.8)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(buttonScale, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Determina o comportamento do botão principal com base no status
  const isLoading = status === "locating" || status === "loading";
  const isAudioReady = status === "ready" || status === "playing";

  const handleMainButton = () => {
    if (isLoading) return;
    if (isAudioReady) {
      togglePlayback();
    } else {
      generateSoundscape();
    }
  };

  // Ícone do botão principal
  const getButtonIcon = (): string => {
    if (status === "playing") return "pause";
    if (isAudioReady) return "play";
    return "radio";
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Cabeçalho ──────────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.appName}>SoundScape AI</Text>
          <Text style={styles.tagline}>A voz da cidade ao seu redor</Text>
        </View>

        {/* ── Indicador de Status ────────────────────────────────────── */}
        <StatusIndicator status={status} />

        {/* ── Área Principal: Ondas + Botão ──────────────────────────── */}
        <Animated.View
          style={[
            styles.mainCard,
            { transform: [{ scale: buttonScale }], opacity: buttonOpacity },
          ]}
        >
          {/* Ondas de áudio */}
          <AudioWaves isPlaying={status === "playing"} />

          {/* Botão central de Play/Pause */}
          <TouchableOpacity
            style={[
              styles.mainButton,
              isLoading && styles.mainButtonDisabled,
              isAudioReady && styles.mainButtonActive,
            ]}
            onPress={handleMainButton}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="large" color={COLORS.text} />
            ) : (
              <Ionicons
                name={getButtonIcon() as any}
                size={44}
                color={COLORS.text}
              />
            )}
          </TouchableOpacity>

          {/* Instruções contextuais */}
          <Text style={styles.buttonHint}>
            {status === "idle" && "Toque para descobrir seu ambiente"}
            {status === "locating" && "Obtendo sua localização..."}
            {status === "loading" && "Criando sua narração urbana..."}
            {status === "ready" && "Toque para ouvir o SoundScape"}
            {status === "playing" && "Narrando seu ambiente..."}
            {status === "error" && "Toque em 'Tentar novamente'"}
          </Text>
        </Animated.View>

        {/* ── Narração Gerada ────────────────────────────────────────── */}
        {narration.length > 0 && (
          <View style={styles.narrationCard}>
            <View style={styles.narrationHeader}>
              <Ionicons
                name="text-outline"
                size={16}
                color={COLORS.accentGlow}
              />
              <Text style={styles.narrationTitle}>Narração</Text>
            </View>
            <Text style={styles.narrationText}>{narration}</Text>
          </View>
        )}

        {/* ── Localização Detectada ──────────────────────────────────── */}
        {location && (
          <View style={styles.locationCard}>
            <Ionicons
              name="location-outline"
              size={14}
              color={COLORS.textMuted}
            />
            <Text style={styles.locationText}>
              {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
            </Text>
          </View>
        )}

        {/* ── Mensagem de Erro ───────────────────────────────────────── */}
        {status === "error" && errorMessage.length > 0 && (
          <View style={styles.errorCard}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={COLORS.error}
            />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {/* ── Botões de Ação Secundários ─────────────────────────────── */}
        <View style={styles.secondaryActions}>
          {/* Botão "Novo SoundScape" — visível quando há áudio pronto */}
          {isAudioReady && (
            <TouchableOpacity style={styles.secondaryButton} onPress={reset}>
              <Ionicons
                name="refresh-outline"
                size={18}
                color={COLORS.accentGlow}
              />
              <Text style={styles.secondaryButtonText}>Novo SoundScape</Text>
            </TouchableOpacity>
          )}

          {/* Botão "Tentar novamente" — visível em caso de erro */}
          {status === "error" && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={generateSoundscape}
            >
              <Ionicons
                name="refresh-circle-outline"
                size={18}
                color={COLORS.error}
              />
              <Text style={[styles.secondaryButtonText, { color: COLORS.error }]}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Rodapé ────────────────────────────────────────────────── */}
        <Text style={styles.footer}>
          Tendências, Mídia e Interação · UFPE 2025
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 48 : 24,
    paddingBottom: 40,
  },

  // Header
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textMuted,
    letterSpacing: 0.3,
  },

  // Status Badge
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: COLORS.surface,
    marginBottom: 32,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: "500",
  },

  // Main Card
  mainCard: {
    width: "100%",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 40,
    paddingHorizontal: 24,
    marginBottom: 20,
    // Sombra
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },

  // Audio Waves
  wavesContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 32,
    height: 48,
  },
  waveBar: {
    width: 6,
    height: 40,
    borderRadius: 4,
  },

  // Main Button
  mainButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    // Sombra do botão
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  mainButtonDisabled: {
    backgroundColor: COLORS.border,
    shadowOpacity: 0,
  },
  mainButtonActive: {
    backgroundColor: COLORS.accent,
    shadowOpacity: 0.5,
  },
  buttonHint: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
    maxWidth: 240,
  },

  // Narration Card
  narrationCard: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 12,
  },
  narrationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  narrationTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.accentGlow,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  narrationText: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 24,
    fontStyle: "italic",
  },

  // Location Card
  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },

  // Error Card
  errorCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.error + "15",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.error + "40",
    padding: 16,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.error,
    lineHeight: 20,
  },

  // Secondary Actions
  secondaryActions: {
    width: "100%",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
    marginBottom: 32,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: COLORS.accentGlow,
    fontWeight: "500",
  },

  // Footer
  footer: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: "center",
    opacity: 0.6,
  },
});
