import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SYSTEM_FONT } from '../../../shared/theme';

export interface PanicButtonProps {
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly isRetrying?: boolean;
  readonly isSending?: boolean;
}

/**
 * Centered circular emergency panic button with continuous outward radar wave rings.
 */
export function PanicButton({
  onPress,
  disabled = false,
  isRetrying = false,
  isSending = false,
}: PanicButtonProps) {
  const [wave1] = useState(() => new Animated.Value(0));
  const [wave2] = useState(() => new Animated.Value(0));
  const [pressScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (disabled) {
      wave1.setValue(0);
      wave2.setValue(0);
      return;
    }

    const duration = isRetrying || isSending ? 1200 : 2000;

    const createRingLoop = (val: Animated.Value, delayMs: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delayMs),
          Animated.timing(val, {
            toValue: 1,
            duration,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );

    const loop1 = createRingLoop(wave1, 0);
    const loop2 = createRingLoop(wave2, Math.round(duration / 2));

    loop1.start();
    loop2.start();

    return () => {
      loop1.stop();
      loop2.stop();
    };
  }, [disabled, isRetrying, isSending, wave1, wave2]);

  const ringColor = isRetrying ? '#f97316' : isSending ? '#3b82f6' : '#ef4444';

  const makeRingStyle = (anim: Animated.Value) => ({
    borderColor: ringColor,
    backgroundColor: ringColor,
    opacity: anim.interpolate({
      inputRange: [0, 0.2, 1],
      outputRange: [0.45, 0.3, 0],
    }),
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.9],
        }),
      },
    ],
  });

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.94,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.stage}>
      <Animated.View pointerEvents="none" style={[styles.radarRing, makeRingStyle(wave1)]} />
      <Animated.View pointerEvents="none" style={[styles.radarRing, makeRingStyle(wave2)]} />

      <Animated.View style={{ transform: [{ scale: pressScale }] }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send panic alert"
          disabled={disabled}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={({ pressed }) => [
            styles.button,
            isRetrying && styles.buttonRetrying,
            isSending && styles.buttonSending,
            pressed && styles.buttonPressed,
            disabled && styles.buttonDisabled,
          ]}
        >
          <Ionicons name="medkit" size={26} color="#ffffff" style={styles.icon} />
          <Text style={styles.sosText}>SOS</Text>
          <Text style={styles.label}>TAP FOR HELP</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const BUTTON_SIZE = 148;

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  radarRing: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 2,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: '#dc2626',
    borderWidth: 4,
    borderColor: '#fecaca',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonRetrying: {
    backgroundColor: '#ea580c',
    borderColor: '#fed7aa',
    shadowColor: '#ea580c',
  },
  buttonSending: {
    backgroundColor: '#2563eb',
    borderColor: '#bfdbfe',
    shadowColor: '#2563eb',
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonDisabled: {
    backgroundColor: '#94a3b8',
    borderColor: '#e2e8f0',
    shadowOpacity: 0,
    elevation: 0,
  },
  icon: {
    marginBottom: 2,
  },
  sosText: {
    fontFamily: SYSTEM_FONT,
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 2,
  },
  label: {
    fontFamily: SYSTEM_FONT,
    color: '#fef2f2',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 4,
  },
});
