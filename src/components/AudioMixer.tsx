import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, PanResponder } from 'react-native';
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
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface SliderData {
  id: string;
  icon: React.ComponentType<any>;
  value: number;
  color: string;
}

interface CircularButtonData {
  id: string;
  icon: React.ComponentType<any>;
  active: boolean;
}

interface SliderComponentProps {
  slider: SliderData;
}

const AudioMixer: React.FC = () => {
  const [sliders, setSliders] = useState<SliderData[]>([
    { id: 'home', icon: Home, value: 50, color: '#3B82F6' },
    { id: 'ambient', icon: Cloud, value: 30, color: '#06B6D4' },
    { id: 'music', icon: Music, value: 70, color: '#10B981' },
    { id: 'cut', icon: Scissors, value: 20, color: '#EAB308' },
    { id: 'fire', icon: Flame, value: 80, color: '#EF4444' },
    { id: 'star', icon: Star, value: 40, color: '#8B5CF6' },
    { id: 'coffee', icon: Coffee, value: 60, color: '#F97316' },
    { id: 'waves', icon: Waves, value: 35, color: '#14B8A6' },
    { id: 'volume', icon: Volume2, value: 90, color: '#6B7280' },
  ]);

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
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  slidersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap', // ✅ allows wrapping into multiple rows
    gap: 40, // works in RN 0.71+, otherwise use margin
    justifyContent: 'space-between',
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
    flexWrap: 'wrap',
    width: 156, // 3 * 48 + 2 * 6 (3 buttons + 2 gaps)
    gap: 12,
  },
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

export default AudioMixer;
