import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface ShimmerItemProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export const ShimmerItem: React.FC<ShimmerItemProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const opacityAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.3,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacityAnim]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: '#EADCE5',
          opacity: opacityAnim,
        },
        style,
      ]}
    />
  );
};

export const ShimmerDashboardLoader: React.FC = () => {
  return (
    <View style={styles.loaderContainer}>
      {/* Header shimmer */}
      <View style={styles.headerShimmer}>
        <View style={styles.rowBetween}>
          <View style={styles.rowCenter}>
            <ShimmerItem width={46} height={46} borderRadius={23} />
            <View style={{ marginLeft: 12 }}>
              <ShimmerItem width={140} height={18} borderRadius={6} />
              <ShimmerItem width={100} height={12} borderRadius={4} style={{ marginTop: 6 }} />
            </View>
          </View>
          <ShimmerItem width={50} height={24} borderRadius={12} />
        </View>
      </View>

      {/* KPI Cards Grid Shimmer */}
      <View style={styles.bodyWrap}>
        <ShimmerItem width={160} height={18} borderRadius={6} style={{ marginBottom: 14 }} />
        <View style={styles.gridRow}>
          <ShimmerItem width="48%" height={95} borderRadius={14} style={{ marginBottom: 12 }} />
          <ShimmerItem width="48%" height={95} borderRadius={14} style={{ marginBottom: 12 }} />
          <ShimmerItem width="48%" height={95} borderRadius={14} />
          <ShimmerItem width="48%" height={95} borderRadius={14} />
        </View>

        {/* Graph Card Shimmer */}
        <ShimmerItem width="100%" height={170} borderRadius={16} style={{ marginTop: 16 }} />

        {/* Deliverables Card Shimmer */}
        <ShimmerItem width="100%" height={120} borderRadius={16} style={{ marginTop: 16 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    backgroundColor: '#FAF7F9',
  },
  headerShimmer: {
    backgroundColor: '#3E103E',
    paddingHorizontal: 16,
    paddingTop: 54,
    paddingBottom: 22,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    borderBottomWidth: 3,
    borderBottomColor: '#B58A45',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bodyWrap: {
    padding: 16,
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
