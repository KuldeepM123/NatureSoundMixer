import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  PanResponder,
} from 'react-native';
import {
  Home,
  Cloud,
  Music,
  Scissors,
  Flame,
  Star,
  Coffee,
  Waves,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Settings,
} from 'lucide-react-native';
import Sound from 'react-native-sound';
import Slider from '@react-native-community/slider';

const { width } = Dimensions.get('window');
Sound.setCategory('Playback');

interface SliderData {
  id: string;
  icon: React.ComponentType<any>;
  value: number;
  color: string;
}

export type CircularButtonData = {
  id: string;
  icon: any;
  active: boolean;
};

interface SliderComponentProps {
  slider: SliderData;
}

interface CircularButtonProps {
  button: CircularButtonData;
  onPress: () => void;
}

const Mixer: React.FC = () => {
  const [sliders, setSliders] = useState<SliderData[]>([
    { id: 'home', icon: Home, value: 0, color: '#3B82F6' },
    { id: 'ambient', icon: Cloud, value: 0, color: '#06B6D4' },
    { id: 'music', icon: Music, value: 0, color: '#10B981' },
    { id: 'cut', icon: Scissors, value: 0, color: '#EAB308' },
    { id: 'fire', icon: Flame, value: 0, color: '#EF4444' },
    { id: 'star', icon: Star, value: 0, color: '#8B5CF6' },
    { id: 'coffee', icon: Coffee, value: 0, color: '#F97316' },
    { id: 'waves', icon: Waves, value: 0, color: '#14B8A6' },
    { id: 'volume', icon: Volume2, value: 0, color: '#6B7280' },
  ]);

  const [circularButtons, setCircularButtons] = useState<CircularButtonData[]>([
    { id: 'play', icon: Play, active: false },
    { id: 'reset', icon: RotateCcw, active: false },
    { id: 'settings', icon: Settings, active: false },
  ]);
  const soundRef = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Load sound once
  useEffect(() => {
    soundRef.current = new Sound('birds.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
        console.error('Failed to load sound', error);
      }
    });
    return () => {
      if (soundRef.current) {
        soundRef.current.release();
      }
    };
  }, []);

  // Handle circular button press
  const handleCircularButtonPress = (id: string) => {
    switch (id) {
      case 'playpause': // renamed button id
        if (isPlaying) {
          soundRef.current?.pause();
          setIsPlaying(false);
        } else {
          soundRef.current?.play(success => {
            if (success) {
              console.log('Finished playing');
            } else {
              console.log('Playback failed');
            }
            setIsPlaying(false); // reset after finishing
          });
          setIsPlaying(true);
        }
        break;

      case 'reset':
        soundRef.current?.stop(() => {
          console.log('Stopped & reset');
        });
        break;

      case 'settings':
        console.log('⚙️ Open settings screen here');
        break;

      default:
        break;
    }

    // Update active button state
    setCircularButtons(prev =>
      prev.map(btn => ({
        ...btn,
        active: btn.id === id, // highlight only the pressed one
      })),
    );
  };

  const handleSliderChange = (id: string, newValue: number): void => {
    setSliders(prev =>
      prev.map(slider =>
        slider.id === id ? { ...slider, value: newValue } : slider,
      ),
    );
  };

  const SliderComponent: React.FC<SliderComponentProps> = ({ slider }) => {
    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (event, gestureState) => {
        const { dy } = gestureState;
        const sliderHeight = 128;
        const deltaPercent = (-dy / sliderHeight) * 100;
        const newValue = Math.max(
          0,
          Math.min(100, slider.value + deltaPercent),
        );
        handleSliderChange(slider.id, newValue);
      },
    });

    const IconComponent = slider.icon;

    return (
      <View style={styles.sliderContainer}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <IconComponent size={16} color="#6B7280" />
        </View>

        {/* Slider Track */}
        <View style={styles.sliderTrack}>
          {/* Slider Fill */}
          <View
            style={[
              styles.sliderFill,
              {
                height: `${slider.value}%`,
                backgroundColor: slider.color,
              },
            ]}
          />

          {/* Slider Handle */}
          <View
            style={[
              styles.sliderHandle,
              {
                bottom: `${slider.value}%`,
              },
            ]}
            {...panResponder.panHandlers}
          />
        </View>

        {/* Value Display */}
        <Text style={styles.valueText}>{Math.round(slider.value)}</Text>
      </View>
    );
  };

  const CircularButton: React.FC<CircularButtonProps> = ({
    button,
    onPress,
  }) => {
    const IconComponent =
      button.id === 'playPause' ? (isPlaying ? Pause : Play) : button.icon;
    return (
      <TouchableOpacity
        style={[styles.button, button.active ? styles.active : styles.inactive]}
        onPress={onPress} // ✅ use it here
      >
        <IconComponent size={24} color={button.active ? 'white' : 'black'} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Section with Sliders */}
      <View style={styles.topSection}>
        {/* Sliders Section */}
        <View style={styles.slidersContainer}>
          {sliders.map(slider => (
            <SliderComponent key={slider.id} slider={slider} />
          ))}
        </View>

        {/* Right Side Controls */}
        <View style={styles.rightControls}>
          {/* Tempo/BPM Display */}
          <View style={styles.tempoContainer}>
            <Text style={styles.tempoText}>10</Text>
            <Text style={styles.tempoText}>60</Text>
            <Text style={styles.tempoText}>120</Text>
          </View>

          {/* Circular Buttons Grid */}
        </View>
      </View>
      <View style={styles.buttonsGrid}>
        {circularButtons.map(button => (
          <CircularButton
            key={button.id}
            button={button}
            onPress={() => handleCircularButtonPress(button.id)}
          />
        ))}
      </View>
      {/* Speaker Grille */}
      <View style={styles.speakerGrille}>
        {Array.from({ length: 64 }).map((_, i) => (
          <View key={i} style={styles.grilleDot} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 16,
    maxWidth: width * 0.9,
    width: '100%',
    // flex: 1,
    flexDirection: 'column',
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  slidersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap', // ✅ allows wrapping into multiple rows
    gap: 40, // works in RN 0.71+, otherwise use margin
    justifyContent: 'center',
  },
  sliderContainer: {
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 12,
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sliderTrack: {
    height: 128,
    width: 24,
    backgroundColor: '#D1D5DB',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  sliderFill: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
  },
  sliderHandle: {
    position: 'absolute',
    width: 32,
    height: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#9CA3AF',
    left: -4,
    transform: [{ translateY: 8 }],
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  valueText: {
    marginTop: 8,
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
  rightControls: {
    alignItems: 'center',
    gap: 16,
    // flexDirection: 'column-reverse',
  },
  tempoContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  tempoText: {
    fontSize: 14,
    color: '#6B7280',
  },
  buttonsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    // alignItems: 'center',
    // flexWrap: 'wrap',
    width: 156, // 3 * 48 + 2 * 6 (3 buttons + 2 gaps)
    gap: 12,
    marginVertical: 24,
  },
  circularButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    // flexDirection: 'column-reverse',
    // flex: 1,
  },
  circularButtonActive: {
    backgroundColor: '#374151',
    borderColor: '#374151',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  circularButtonInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  active: { backgroundColor: '#4ade80' }, // green when active
  inactive: { backgroundColor: '#d1d5db' }, // gray when inactive
  speakerGrille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    width: 128,
    gap: 4,
  },
  grilleDot: {
    width: 4,
    height: 4,
    backgroundColor: '#9CA3AF',
    borderRadius: 2,
  },
});

export default Mixer;
