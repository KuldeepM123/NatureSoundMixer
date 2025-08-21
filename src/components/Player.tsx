import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Slider from '@react-native-community/slider';
import Sound from 'react-native-sound';

Sound.setCategory('Playback');

const soundList = [
  { key: 'rain', label: 'Rain', emoji: '🌧', file: 'rain.mp3' },
  { key: 'wind', label: 'Wind', emoji: '🌬', file: 'wind.mp3' },
  { key: 'ocean', label: 'Ocean Waves', emoji: '🌊', file: 'ocean.mp3' },
  { key: 'birds', label: 'Birds', emoji: '🐦', file: 'birds.mp3' },
  { key: 'fire', label: 'Fire', emoji: '🔥', file: 'fire.mp3' },
  { key: 'forest', label: 'Forest', emoji: '🌲', file: 'forest.mp3' },
  { key: 'crickets', label: 'Crickets', emoji: '🦗', file: 'crickets.mp3' },
  { key: 'air', label: 'Water Stream', emoji: '💧', file: 'air.mp3' },
];

const Player = () => {
  const [isPlaying, setIsPlaying] = useState<Record<string, boolean>>(
    soundList.reduce((acc, sound) => ({ ...acc, [sound.key]: false }), {}),
  );

  const [volumes, setVolumes] = useState<Record<string, number>>(
    soundList.reduce((acc, s) => ({ ...acc, [s.key]: 0.5 }), {}),
  );

  const [masterVolume, setMasterVolume] = useState(1);
  const soundRefs = useRef<Record<string, Sound | null>>({});

  useEffect(() => {
    soundList.forEach(s => {
      const sound = new Sound(s.file, Sound.MAIN_BUNDLE, error => {
        if (error) {
          console.log('Failed to load sound', s.key, error);
          return;
        }
        sound.setNumberOfLoops(-1);
        sound.setVolume(volumes[s.key] * masterVolume);
      });
      soundRefs.current[s.key] = sound;
    });

    return () => {
      Object.values(soundRefs.current).forEach(s => s?.release());
    };
  }, []);

  const handlePress = (soundKey: string) => {
    const sound = soundRefs.current[soundKey];
    if (!sound) return;

    if (isPlaying[soundKey]) {
      sound.pause();
      setIsPlaying(prev => ({ ...prev, [soundKey]: false }));
    } else {
      sound.setNumberOfLoops(-1);
      sound.play();
      setIsPlaying(prev => ({ ...prev, [soundKey]: true }));
    }
  };

  const updateVolume = (key: string, value: number) => {
    setVolumes(prev => ({ ...prev, [key]: value }));
    const sound = soundRefs.current[key];
    if (sound) {
      sound.setVolume(value * masterVolume);
      if (value === 0 && isPlaying[key]) {
        sound.pause();
        setIsPlaying(prev => ({ ...prev, [key]: false }));
      }
    }
  };

  const handleMasterVolumeChange = (value: number) => {
    setMasterVolume(value);
    Object.keys(volumes).forEach(key => {
      const sound = soundRefs.current[key];
      if (sound) {
        sound.setVolume(volumes[key] * value);
        if (value === 0 && isPlaying[key]) {
          sound.pause();
          setIsPlaying(prev => ({ ...prev, [key]: false }));
        }
      }
    });
  };

  const togglePlayAll = () => {
    const anyPlaying = Object.values(isPlaying).some(playing => playing);

    if (anyPlaying) {
      Object.keys(soundRefs.current).forEach(key => {
        const sound = soundRefs.current[key];
        if (sound && isPlaying[key]) {
          sound.pause();
        }
      });
      setIsPlaying(
        soundList.reduce((acc, s) => ({ ...acc, [s.key]: false }), {}),
      );
    } else {
      Object.keys(soundRefs.current).forEach(key => {
        const sound = soundRefs.current[key];
        if (sound && volumes[key] > 0 && masterVolume > 0) {
          sound.setNumberOfLoops(-1);
          sound.play();
        }
      });
      const newPlayingState = soundList.reduce(
        (acc, s) => ({
          ...acc,
          [s.key]: volumes[s.key] > 0 && masterVolume > 0,
        }),
        {},
      );
      setIsPlaying(newPlayingState);
    }
  };

  const resetAll = () => {
    Object.values(soundRefs.current).forEach(s => s?.pause());
    setVolumes(soundList.reduce((acc, s) => ({ ...acc, [s.key]: 0 }), {}));
    setIsPlaying(
      soundList.reduce((acc, s) => ({ ...acc, [s.key]: false }), {}),
    );
    setMasterVolume(1);
    Object.keys(soundRefs.current).forEach(key => {
      const sound = soundRefs.current[key];
      if (sound) sound.setVolume(0);
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {soundList.map(s => (
        <View key={s.key} style={styles.sliderContainer}>
          <TouchableOpacity
            onPress={() => handlePress(s.key)}
            style={styles.iconButton}
          >
            <Text
              style={[
                styles.emojiText,
                {
                  backgroundColor: isPlaying[s.key] ? '#808080' : '#ffffff',
                  borderRadius: 25,
                  width: 20,
                  height: 20,
                  textAlign: 'center',
                  textAlignVertical: 'center',
                  lineHeight: 20,
                },
              ]}
            >
              {s.emoji}
            </Text>
          </TouchableOpacity>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={volumes[s.key]}
            onValueChange={val => updateVolume(s.key, val)}
            minimumTrackTintColor="#2e8b57"
            maximumTrackTintColor="#ccc"
          />
          <Text style={styles.label}>{s.label}</Text>
        </View>
      ))}

      <Text style={[styles.label, { marginTop: 12 }]}>🎚 Master Volume</Text>
      <Slider
        style={styles.masterSlider}
        minimumValue={0}
        maximumValue={1}
        value={masterVolume}
        onValueChange={handleMasterVolumeChange}
        minimumTrackTintColor="#2e8b57"
        maximumTrackTintColor="#ccc"
      />

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={togglePlayAll}>
          <Text style={styles.buttonText}>
            {Object.values(isPlaying).some(p => p) ? '⏸ PAUSE' : '▶️ PLAY'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.reset]}
          onPress={resetAll}
        >
          <Text style={styles.buttonText}>🔄 RESET</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sliderContainer: {
    width: '23%',
    marginBottom: 60,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 30,
  },
  slider: {
    transform: [{ rotate: '-90deg' }],
    width: '100%',
    height: 40,
  },
  masterSlider: {
    width: 200,
    height: 45,
  },
  iconButton: {
    padding: 10,
    borderRadius: 50,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  button: {
    backgroundColor: '#1e90ff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginHorizontal: 10,
    borderRadius: 8,
  },
  reset: {
    backgroundColor: '#ff6347',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emojiText: {
    fontSize: 15,
    // textAlign: 'center',
    // justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Player;
