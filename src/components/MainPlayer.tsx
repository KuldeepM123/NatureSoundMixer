// import React, { useState } from 'react';
// import { StyleSheet } from 'react-native';
// import { TouchableOpacity } from 'react-native';
// import {
//   Play,
//   Pause,
//   SkipForward,
//   SkipBack,
//   RotateCcw,
//   Settings,
// } from 'lucide-react-native';

// interface CircularButtonData {
//   id: string;
//   icon: React.ComponentType<any>;
//   active: boolean;
// }

// interface CircularButtonProps {
//   button?: CircularButtonData;
// }

// const MainPlayer: React.FC<CircularButtonProps> = ({ button }) => {
//   const [circularButtons, setCircularButtons] = useState<CircularButtonData[]>([
//     { id: 'play', icon: Play, active: false },
//     { id: 'pause', icon: Pause, active: true },
//     { id: 'forward', icon: SkipForward, active: false },
//     { id: 'back', icon: SkipBack, active: false },
//     { id: 'reset', icon: RotateCcw, active: false },
//     { id: 'settings', icon: Settings, active: false },
//   ]);

//   const handleCircularButtonPress = (id: string): void => {
//     setCircularButtons(prev =>
//       prev.map(button =>
//         button.id === id ? { ...button, active: !button.active } : button,
//       ),
//     );
//   };
//   const currentButton = button || circularButtons[0];
//   const IconComponent = currentButton.icon;

//   return (
//     <TouchableOpacity
//       style={[
//         styles.circularButton,
//         currentButton.active
//           ? styles.circularButtonActive
//           : styles.circularButtonInactive,
//       ]}
//       onPress={() => handleCircularButtonPress(currentButton.id)}
//     >
//       <IconComponent
//         size={20}
//         color={currentButton.active ? '#FFFFFF' : '#6B7280'}
//       />
//     </TouchableOpacity>
//   );
// };

// const styles = StyleSheet.create({
//   circularButton: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     borderWidth: 2,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   circularButtonActive: {
//     backgroundColor: '#374151',
//     borderColor: '#374151',
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 4,
//     },
//     shadowOpacity: 0.25,
//     shadowRadius: 4,
//     elevation: 4,
//   },
//   circularButtonInactive: {
//     backgroundColor: '#FFFFFF',
//     borderColor: '#D1D5DB',
//   },
// });
// export default MainPlayer;
