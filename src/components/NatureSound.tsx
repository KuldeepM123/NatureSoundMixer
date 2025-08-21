import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import RNSound from 'react-native-sound'; // alias to avoid name clash

// ---------- Setup ----------
RNSound.setCategory('Playback'); // iOS: play in silent mode; Android: fine
const { width } = Dimensions.get('window');

// ---------- Types ----------
type VolumeKeys =
  | 'rain'
  | 'wind'
  | 'ocean'
  | 'birds'
  | 'fire'
  | 'forest'
  | 'crickets'
  | 'air';

type VolumeState = Record<VolumeKeys, number>;

type TrackDef = {
  id: VolumeKeys;
  label: string;
  file: string; // file must live in android/app/src/main/res/raw and iOS bundle
};

// ---------- Tracks ----------
const TRACKS: TrackDef[] = [
  { id: 'rain', label: '🌧 Rain', file: 'rain.mp3' },
  { id: 'wind', label: '🌬 Wind', file: 'wind.mp3' },
  { id: 'ocean', label: '🌊 Ocean Waves', file: 'ocean.mp3' },
  { id: 'birds', label: '🐦 Birds', file: 'birds.mp3' },
  { id: 'fire', label: '🔥 Fire', file: 'fire.mp3' },
  { id: 'forest', label: '🌲 Forest', file: 'forest.mp3' },
  { id: 'crickets', label: '🦗 Crickets', file: 'crickets.mp3' },
  { id: 'air', label: '❄️ Air', file: 'air.mp3' },
];

// Helpers
const createInitialVolumes = (v = 0.5): VolumeState =>
  TRACKS.reduce((acc, t) => ((acc[t.id] = v), acc), {} as VolumeState);

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

// ---------- Component ----------
const NatureMixer: React.FC = () => {
  const [trackVolumes, setTrackVolumes] = useState<VolumeState>(
    createInitialVolumes(0.5),
  );
  const [volumes, setVolumes] = useState<Record<VolumeKeys, number>>({
    rain: 0.5,
    wind: 0.5,
    ocean: 0.5,
    birds: 0.5,
    fire: 0.5,
    forest: 0.5,
    crickets: 0.5,
    air: 0.5,
  });
  const [masterVolume, setMasterVolume] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true); // auto-start playing once loaded

  // Keep native sound objects
  const soundRefs = useRef<Record<VolumeKeys, RNSound | null>>({
    rain: null,
    wind: null,
    ocean: null,
    birds: null,
    fire: null,
    forest: null,
    crickets: null,
    air: null,
  });

  // Precompute effective volumes (per-track * master) to keep logic tidy
  const effectiveVolumes = useMemo(() => {
    const mv = clamp01(masterVolume);
    const out: VolumeState = { ...trackVolumes } as VolumeState;
    (Object.keys(trackVolumes) as VolumeKeys[]).forEach(k => {
      out[k] = clamp01(trackVolumes[k] * mv);
    });
    return out;
  }, [trackVolumes, masterVolume]);

  // Load all sounds once
  useEffect(() => {
    let released = false;

    TRACKS.forEach(t => {
      const snd = new RNSound(t.file, RNSound.MAIN_BUNDLE, error => {
        if (released) return;
        if (error) {
          console.warn(`❌ Failed to load "${t.id}"`, error);
          soundRefs.current[t.id] = null;
          return;
        }
        soundRefs.current[t.id] = snd;
        snd.setNumberOfLoops(-1); // loop forever
        snd.setVolume(effectiveVolumes[t.id]); // initial volume based on current sliders + master
        if (isPlaying) {
          // Start playback if global state says playing
          snd.play(success => {
            if (!success) console.warn(`⚠️ Playback failed for "${t.id}"`);
          });
        }
      });
    });

    // Cleanup
    return () => {
      released = true;
      Object.values(soundRefs.current).forEach(s => s?.release());
      (Object.keys(soundRefs.current) as VolumeKeys[]).forEach(
        k => (soundRefs.current[k] = null),
      );
    };
    // We intentionally run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply volume updates to native sounds whenever any effective volume changes
  useEffect(() => {
    (Object.keys(effectiveVolumes) as VolumeKeys[]).forEach(k => {
      const s = soundRefs.current[k];
      if (s) s.setVolume(effectiveVolumes[k]);
    });
  }, [effectiveVolumes]);

  // Toggle global play/pause
  const togglePlayPause = () => {
    setIsPlaying(prev => {
      const next = !prev;
      (Object.keys(soundRefs.current) as VolumeKeys[]).forEach(k => {
        const s = soundRefs.current[k];
        if (!s) return;
        if (next) {
          // resume/play
          // RNSound uses .play() to resume after pause
          s.play(success => {
            if (!success) console.warn(`⚠️ Resume failed for "${k}"`);
          });
        } else {
          s.pause();
        }
      });
      return next;
    });
  };

  // Handle per-track slider
  const handleTrackVolumeChange = (id: VolumeKeys, value: number) => {
    setVolumes(prev => {
      const updated = { ...prev, [id]: value };

      const sound = soundRefs.current[id];
      if (sound) {
        sound.setVolume(value * masterVolume); // apply master multiplier
      }

      return updated;
    });
  };

  // Master slider
  const handleMasterVolumeChange = (value: number) => {
    setMasterVolume(value);
    Object.entries(volumes).forEach(([id, vol]) => {
      const sound = soundRefs.current[id as VolumeKeys];
      if (sound) {
        sound.setVolume(vol * value); // scale individual vol × master
      }
    });
  };

  // Reset: stop + zero all track sliders + master to 1.0 (or 0.5 if you prefer)
  const resetMixer = () => {
    (Object.keys(soundRefs.current) as VolumeKeys[]).forEach(k => {
      const s = soundRefs.current[k];
      if (s) {
        s.stop(); // also resets position to start
        s.setVolume(0);
      }
    });
    setTrackVolumes(createInitialVolumes(0)); // zero all tracks
    setMasterVolume(1.0);
    setIsPlaying(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🌿 Nature Sound Mixer</Text>

      {/* Track sliders */}
      {TRACKS.map(t => (
        <View key={t.id} style={styles.sliderBlock}>
          <Text style={styles.label}>{t.label}</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={trackVolumes[t.id]}
            onValueChange={val => handleTrackVolumeChange(t.id, val)}
          />
        </View>
      ))}

      {/* Master volume */}
      <Text style={[styles.label, { marginTop: 8 }]}>🎚 Master Volume</Text>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={1}
        value={masterVolume}
        onValueChange={val => handleMasterVolumeChange} // ✅ scales all sounds
        minimumTrackTintColor="#1fb28a"
        maximumTrackTintColor="#d3d3d3"
        thumbTintColor="#1a9274"
      />

      {/* Controls */}
      <View style={styles.buttons}>
        <Button
          title={isPlaying ? '⏸ Pause' : '▶️ Play'}
          onPress={togglePlayPause}
        />
        <Button title="🔄 Reset" onPress={resetMixer} />
      </View>
    </ScrollView>
  );
};

export default NatureMixer;

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 16,
    maxWidth: width * 0.9,
    width: '100%',
    flexDirection: 'column',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  label: { fontSize: 16, marginBottom: 6 },
  sliderBlock: { marginBottom: 14 },
  slider: { width: '100%', height: 40 },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 18,
  },
});
