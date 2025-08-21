import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, StyleSheet, ScrollView } from 'react-native';
import Slider from '@react-native-community/slider';
import Sound from 'react-native-sound';

// Allow iOS playback in silent mode
Sound.setCategory('Playback');
type SoundId =
  | 'rain'
  | 'wind'
  | 'ocean'
  | 'birds'
  | 'fire'
  | 'forest'
  | 'crickets'
  | 'stream';

type Volumes = Record<SoundId, number>;

const [volumes, setVolumes] = useState<Volumes>({
  rain: 0.5,
  wind: 0.5,
  ocean: 0.5,
  birds: 0.5,
  fire: 0.5,
  forest: 0.5,
  crickets: 0.5,
  stream: 0.5,
});

const NatureMixer: React.FC = () => {
  // Sound references
  const sounds = useRef<Record<string, Sound | null>>({});

  // Volumes for 8 sounds
  const [volumes, setVolumes] = useState({
    rain: 0.5,
    wind: 0.5,
    ocean: 0.5,
    birds: 0.5,
    fire: 0.5,
    forest: 0.5,
    crickets: 0.5,
    stream: 0.5,
  });

  const [masterVolume, setMasterVolume] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Load sounds once
  useEffect(() => {
    const loadSound = (key: string, file: string) => {
      sounds.current[key] = new Sound(file, Sound.MAIN_BUNDLE, error => {
        if (error) {
          console.log(`❌ Error loading ${key}:`, error);
        } else {
          console.log(`✅ Loaded ${key}`);
        }
      });
    };

    loadSound('rain', 'rain.mp3');
    loadSound('wind', 'wind.mp3');
    loadSound('ocean', 'ocean.mp3');
    loadSound('birds', 'birds.mp3');
    loadSound('fire', 'fire.mp3');
    loadSound('forest', 'forest.mp3');
    loadSound('crickets', 'crickets.mp3');
    loadSound('stream', 'stream.mp3');

    return () => {
      Object.values(sounds.current).forEach(s => s?.release());
    };
  }, []);

  // Toggle Play/Pause
  const togglePlayPause = () => {
    if (isPlaying) {
      Object.values(sounds.current).forEach(s => s?.pause());
      setIsPlaying(false);
    } else {
      Object.entries(sounds.current).forEach(([key, s]) => {
        if (s) {
          s.setNumberOfLoops(-1);
          s.setVolume(volumes[key as keyof typeof volumes] * masterVolume);
          s.play();
        }
      });
      setIsPlaying(true);
    }
  };

  // Adjust individual volume
  const handleVolumeChange = (key: keyof typeof volumes, value: number) => {
    setVolumes(prev => ({ ...prev, [key]: value }));
    sounds.current[key]?.setVolume(value * masterVolume);
  };

  // Adjust master volume
  const handleMasterVolumeChange = (value: number) => {
    setMasterVolume(value);
    Object.entries(sounds.current).forEach(([key, s]) => {
      s?.setVolume(volumes[key as keyof typeof volumes] * value);
    });
  };

  // Reset everything
  const resetMixer = () => {
    setVolumes({
      rain: 0,
      wind: 0,
      ocean: 0,
      birds: 0,
      fire: 0,
      forest: 0,
      crickets: 0,
      stream: 0,
    });
    setMasterVolume(1.0);
    Object.values(sounds.current).forEach(s => {
      s?.stop();
      s?.setVolume(0);
    });
    setIsPlaying(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🌿 Nature Sound Mixer</Text>

      {/* Sliders for each sound */}
      {/* <Text>🌧 Rain</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.rain}
        onValueChange={val => handleVolumeChange('rain', val)}
      />

      <Text>🌬 Wind</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.wind}
        onValueChange={val => handleVolumeChange('wind', val)}
      />

      <Text>🌊 Ocean Waves</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.ocean}
        onValueChange={val => handleVolumeChange('ocean', val)}
      />

      <Text>🐦 Birds</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.birds}
        onValueChange={val => handleVolumeChange('birds', val)}
      />

      <Text>🔥 Fire</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.fire}
        onValueChange={val => handleVolumeChange('fire', val)}
      />

      <Text>🌲 Forest</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.forest}
        onValueChange={val => handleVolumeChange('forest', val)}
      />

      <Text>🐸 Crickets</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.crickets}
        onValueChange={val => handleVolumeChange('crickets', val)}
      />

      <Text>❄️ Water Stream</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={volumes.stream}
        onValueChange={val => handleVolumeChange('stream', val)}
      /> */}
      {sounds.map(sound => (
        <View key={sound.id} style={styles.sliderBlock}>
          <Text>{sound.label}</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={volumes[sound.id as SoundId]} // ✅ Type-safe access
            onValueChange={val => handleVolumeChange(sound.id as SoundId, val)}
          />
        </View>
      ))}

      {/* Master volume */}
      <Text>🎚 Master Volume</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        value={masterVolume}
        onValueChange={handleMasterVolumeChange}
      />

      {/* Buttons */}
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

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 20,
    gap: 12,
  },
  slider: {
    width: 220, // adjust this to control horizontal space
    height: 25, // controls slider thickness
    marginVertical: 5, // spacing above/below each slider
    alignSelf: 'center', // keeps slider centered
  },
  sliderBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 2, // reduce block spacing
  },
  label: {
    fontSize: 16,
    width: 100, // fix label width so slider sits closer
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
});
