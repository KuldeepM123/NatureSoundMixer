import React from 'react';
import { View, StyleSheet, Text, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// import AudioMixer from './src/components/AudioMixer'; // Adjust the import path as needed
// import DotGrid from './src/components/DotGrid';
// import MainPlayer from './src/components/MainPlayer';
// import Mixer from './src/components/Mixer';
// import NatureSound from './src/components/NatureSound';
import Nature from './src/components/Nature';
import Player from './src/components/Player';

const App = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Nature Sound</Text>
      <View style={styles.content}>
        {/* <Mixer /> */}
        {/* <NatureSound /> */}
        {/* <Nature /> */}
        <Player />
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3eaf7ff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#bf49fbff',
    textAlign: 'center',
    paddingVertical: 16,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    flexDirection: 'column-reverse',
  },
});

export default App;
