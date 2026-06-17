import { useState, useRef, useCallback } from "react";
import * as Location from "expo-location";
import { AppStatus, UserLocation } from "../types";
import { fetchSoundscape } from "../services/api";

export function useSoundscape() {
  const [status, setStatus] = useState<AppStatus>("idle");
  const [narration, setNarration] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [location, setLocation] = useState<UserLocation | null>(null);

  const playerRef = useRef<any>(null);

  const cleanupSound = useCallback(async () => {
    if (playerRef.current) {
      try {
        playerRef.current.remove();
      } catch (_) {}
      playerRef.current = null;
    }
  }, []);

  const generateSoundscape = useCallback(async () => {
    try {
      setStatus("locating");
      setErrorMessage("");

      const { status: permStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (permStatus !== "granted") {
        throw new Error(
          "Permissão de localização negada. Habilite nas configurações do dispositivo."
        );
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const userLocation: UserLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setLocation(userLocation);

      setStatus("loading");

      const data = await fetchSoundscape(
        userLocation.latitude,
        userLocation.longitude
      );

      if (!data.success || !data.audioBase64) {
        throw new Error(data.error ?? "Falha ao gerar o SoundScape.");
      }

      setNarration(data.narration ?? "");

      await cleanupSound();

      const { createAudioPlayer } = require("expo-audio");
      const player = createAudioPlayer({
        uri: `data:audio/wav;base64,${data.audioBase64}`,
      });

      playerRef.current = player;

      player.addListener("playbackStatusUpdate", (playbackStatus: any) => {
        if (playbackStatus.didJustFinish) {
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

  const togglePlayback = useCallback(async () => {
    if (!playerRef.current) return;

    try {
      if (status === "ready") {
        playerRef.current.play();
        setStatus("playing");
      } else if (status === "playing") {
        playerRef.current.pause();
        setStatus("ready");
      }
    } catch (err: any) {
      console.error("[useSoundscape] Erro no playback:", err.message);
      setErrorMessage("Erro ao reproduzir o áudio.");
      setStatus("error");
    }
  }, [status]);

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