import { useState, useRef, useCallback } from "react";
import { Audio } from "expo-av";
import * as Location from "expo-location";
import { AppStatus, UserLocation } from "../types";
import { fetchSoundscape } from "../services/api";

/**
 * Hook principal do SoundScape AI.
 * Encapsula toda a lógica de negócio, mantendo o componente limpo.
 *
 * Responsabilidades:
 * - Solicitar permissão e obter localização GPS
 * - Chamar o backend para gerar o SoundScape
 * - Controlar a reprodução do áudio (play/pause)
 * - Gerenciar o estado global da aplicação
 */
export function useSoundscape() {
  const [status, setStatus] = useState<AppStatus>("idle");
  const [narration, setNarration] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [location, setLocation] = useState<UserLocation | null>(null);

  // Referência ao objeto de som do expo-av
  const soundRef = useRef<Audio.Sound | null>(null);

  /**
   * Limpa o objeto de som anterior para evitar vazamentos de memória.
   */
  const cleanupSound = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  }, []);

  /**
   * Fluxo completo: localização → backend → áudio.
   * Chamado quando o usuário pressiona o botão principal pela primeira vez.
   */
  const generateSoundscape = useCallback(async () => {
    try {
      // ── Passo 1: Permissão de localização ──────────────────────────────
      setStatus("locating");
      setErrorMessage("");

      const { status: permStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (permStatus !== "granted") {
        throw new Error(
          "Permissão de localização negada. Habilite nas configurações do dispositivo."
        );
      }

      // Obtém a posição atual com alta precisão
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const userLocation: UserLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setLocation(userLocation);

      // ── Passo 2: Gera o SoundScape no backend ─────────────────────────
      setStatus("loading");

      const data = await fetchSoundscape(
        userLocation.latitude,
        userLocation.longitude
      );

      if (!data.success || !data.audioBase64) {
        throw new Error(data.error ?? "Falha ao gerar o SoundScape.");
      }

      setNarration(data.narration ?? "");

      // ── Passo 3: Prepara o áudio para reprodução ───────────────────────
      await cleanupSound();

      // Configura o modo de áudio para reprodução em speaker
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true, // Toca mesmo no modo silencioso do iOS
      });

      // Carrega o MP3 a partir do base64
      const { sound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mp3;base64,${data.audioBase64}` },
        { shouldPlay: false } // Não toca automaticamente; usuário controla
      );

      soundRef.current = sound;

      // Callback quando o áudio termina — retorna ao estado "ready"
      sound.setOnPlaybackStatusUpdate((playbackStatus) => {
        if (
          playbackStatus.isLoaded &&
          playbackStatus.didJustFinish
        ) {
          setStatus("ready");
        }
      });

      setStatus("ready");
    } catch (err: any) {
      console.error("[useSoundscape] Erro:", err.message);
      setErrorMessage(err.message ?? "Erro desconhecido.");
      setStatus("error");
    }
  }, [cleanupSound]);

  /**
   * Alterna entre play e pause.
   * Se o status for "ready", inicia a reprodução.
   * Se o status for "playing", pausa.
   */
  const togglePlayback = useCallback(async () => {
    if (!soundRef.current) return;

    try {
      if (status === "ready") {
        await soundRef.current.playAsync();
        setStatus("playing");
      } else if (status === "playing") {
        await soundRef.current.pauseAsync();
        setStatus("ready");
      }
    } catch (err: any) {
      console.error("[useSoundscape] Erro no playback:", err.message);
      setErrorMessage("Erro ao reproduzir o áudio.");
      setStatus("error");
    }
  }, [status]);

  /**
   * Reinicia o fluxo do zero — permite gerar um novo SoundScape.
   */
  const reset = useCallback(async () => {
    await cleanupSound();
    setStatus("idle");
    setNarration("");
    setErrorMessage("");
  }, [cleanupSound]);

  return {
    status,
    narration,
    errorMessage,
    location,
    generateSoundscape,
    togglePlayback,
    reset,
  };
}
