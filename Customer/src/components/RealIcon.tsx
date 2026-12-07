import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export type RealIconName =
  | 'home'
  | 'projects'
  | 'billing'
  | 'services'
  | 'profile'
  | 'settings'
  | 'support'
  | 'quotes'
  | 'meetings'
  | 'documents'
  | 'contracts'
  | 'feedback'
  | 'security'
  | 'bell'
  | 'check'
  | 'download'
  | 'arrow-right'
  | 'chart'
  | 'wallet';

interface RealIconProps {
  name: RealIconName;
  size?: number;
  focused?: boolean;
}

export const RealIcon: React.FC<RealIconProps> = ({ name, size = 26, focused = false }) => {
  switch (name) {
    case 'home':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          {/* Detailed Vibrant Roof with overhang */}
          <View
            style={{
              width: 0,
              height: 0,
              borderLeftWidth: size * 0.46,
              borderRightWidth: size * 0.46,
              borderBottomWidth: size * 0.40,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: focused ? '#803160' : '#B58A45', // Gold accent or plum
            }}
          />
          {/* House body with warm contrast and entrance */}
          <View
            style={{
              width: size * 0.74,
              height: size * 0.48,
              backgroundColor: focused ? '#803160' : '#FAF5EA',
              borderColor: focused ? '#5E1B44' : '#B58A45',
              borderWidth: 1.5,
              borderBottomLeftRadius: 4,
              borderBottomRightRadius: 4,
              marginTop: -1,
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            {/* Real arched wooden door with gold handle */}
            <View
              style={{
                width: size * 0.26,
                height: size * 0.32,
                backgroundColor: focused ? '#B58A45' : '#803160',
                borderTopLeftRadius: 4,
                borderTopRightRadius: 4,
                flexDirection: 'row',
                justifyContent: 'flex-end',
                alignItems: 'center',
                paddingRight: 1.5,
              }}
            >
              <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: '#FAF5EA' }} />
            </View>
          </View>
        </View>
      );

    case 'projects':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          {/* Real Colorful 3-Tier Isometric Bar Analytics */}
          <View
            style={{
              width: size * 0.92,
              height: size * 0.86,
              backgroundColor: focused ? '#FAF5EA' : '#FFFFFF',
              borderRadius: 6,
              borderWidth: 1.5,
              borderColor: focused ? '#B58A45' : '#E2E8F0',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              paddingHorizontal: 3.5,
              paddingBottom: 2.5,
              shadowColor: '#803160',
              shadowOpacity: 0.1,
              shadowOffset: { width: 0, height: 1 },
              elevation: 1,
            }}
          >
            {/* Bar 1 - Deep Plum */}
            <View style={{ width: size * 0.20, height: size * 0.40, backgroundColor: '#803160', borderRadius: 3 }} />
            {/* Bar 2 - Rich Gold */}
            <View style={{ width: size * 0.20, height: size * 0.72, backgroundColor: '#B58A45', borderRadius: 3 }} />
            {/* Bar 3 - Emerald Green */}
            <View style={{ width: size * 0.20, height: size * 0.54, backgroundColor: '#16A36A', borderRadius: 3 }} />
          </View>
        </View>
      );

    case 'billing':
    case 'wallet':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          {/* Realistic High-End Smart Payment Card */}
          <View
            style={{
              width: size * 0.96,
              height: size * 0.70,
              backgroundColor: focused ? '#B58A45' : '#16A36A',
              borderRadius: 6,
              paddingVertical: 2.5,
              justifyContent: 'space-between',
              elevation: 3,
              shadowColor: '#B58A45',
              shadowOpacity: 0.35,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            {/* Magnetic Stripe / Gold Band */}
            <View style={{ width: '100%', height: size * 0.16, backgroundColor: focused ? '#742354' : '#0B5E3C' }} />
            {/* Golden EMV Chip & Embossed Line */}
            <View style={{ flexDirection: 'row', paddingHorizontal: 4, alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ width: size * 0.22, height: size * 0.16, backgroundColor: '#FDE68A', borderRadius: 1.5, borderWidth: 0.5, borderColor: '#B58A45' }} />
              <View style={{ width: size * 0.35, height: 3, backgroundColor: 'rgba(255, 255, 255, 0.7)', borderRadius: 1.5 }} />
            </View>
          </View>
        </View>
      );

    case 'services':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          {/* Elevated Multi-Colour 4-Quadrant App Hub */}
          <View
            style={{
              width: size * 0.88,
              height: size * 0.88,
              flexWrap: 'wrap',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignContent: 'space-between',
            }}
          >
            {/* Plum Pill */}
            <View style={{ width: size * 0.38, height: size * 0.38, backgroundColor: '#803160', borderRadius: 4.5, elevation: 2 }} />
            {/* Emerald Pill */}
            <View style={{ width: size * 0.38, height: size * 0.38, backgroundColor: '#16A36A', borderRadius: 4.5, elevation: 2 }} />
            {/* Gold Pill */}
            <View style={{ width: size * 0.38, height: size * 0.38, backgroundColor: '#B58A45', borderRadius: 4.5, elevation: 2 }} />
            {/* Sapphire Blue Pill */}
            <View style={{ width: size * 0.38, height: size * 0.38, backgroundColor: '#2563EB', borderRadius: 4.5, elevation: 2 }} />
          </View>
        </View>
      );

    case 'profile':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          {/* User Head with Gold Rim */}
          <View
            style={{
              width: size * 0.44,
              height: size * 0.44,
              borderRadius: size * 0.22,
              backgroundColor: focused ? '#803160' : '#B58A45',
              borderWidth: 1.5,
              borderColor: '#FAF5EA',
            }}
          />
          {/* User Shoulders & Suit with Two-Tone */}
          <View
            style={{
              width: size * 0.84,
              height: size * 0.44,
              backgroundColor: focused ? '#5E1B44' : '#803160',
              borderTopLeftRadius: size * 0.42,
              borderTopRightRadius: size * 0.42,
              marginTop: 1.5,
              borderWidth: 1,
              borderColor: '#FAF5EA',
              alignItems: 'center',
            }}
          >
            {/* Gold Tie / Collar */}
            <View style={{ width: 3, height: size * 0.22, backgroundColor: '#B58A45' }} />
          </View>
        </View>
      );

    case 'quotes':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.82,
              height: size * 0.95,
              backgroundColor: '#FAF5EA',
              borderColor: '#B58A45',
              borderWidth: 1.8,
              borderRadius: 5,
              padding: 3,
              justifyContent: 'space-around',
              elevation: 1,
            }}
          >
            <View style={{ width: '85%', height: 2.5, backgroundColor: '#B58A45', borderRadius: 1 }} />
            <View style={{ width: '60%', height: 2, backgroundColor: '#803160', borderRadius: 1 }} />
            <View style={{ width: '75%', height: 2, backgroundColor: '#16A36A', borderRadius: 1 }} />
            <View style={{ width: '40%', height: 2, backgroundColor: '#B58A45', borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'meetings':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.92,
              height: size * 0.88,
              borderRadius: 6,
              backgroundColor: '#FFFFFF',
              borderWidth: 1.8,
              borderColor: '#803160',
              overflow: 'hidden',
              elevation: 2,
            }}
          >
            {/* Top Red/Plum Header Bar */}
            <View style={{ width: '100%', height: size * 0.30, backgroundColor: '#803160', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
              <View style={{ width: 2.5, height: 3.5, backgroundColor: '#FAF5EA', borderRadius: 1 }} />
              <View style={{ width: 2.5, height: 3.5, backgroundColor: '#FAF5EA', borderRadius: 1 }} />
            </View>
            {/* Mini Calendar Dots with Vibrant Colors */}
            <View style={{ flex: 1, padding: 2, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', alignItems: 'center' }}>
              <View style={{ width: 4, height: 4, backgroundColor: '#B58A45', borderRadius: 2 }} />
              <View style={{ width: 4, height: 4, backgroundColor: '#16A36A', borderRadius: 2 }} />
              <View style={{ width: 4, height: 4, backgroundColor: '#E11D48', borderRadius: 2 }} />
              <View style={{ width: 4, height: 4, backgroundColor: '#2563EB', borderRadius: 2 }} />
            </View>
          </View>
        </View>
      );

    case 'documents':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.84,
              height: size * 0.96,
              backgroundColor: '#FFFFFF',
              borderColor: '#2563EB',
              borderWidth: 1.8,
              borderRadius: 5,
              padding: 3,
              justifyContent: 'center',
              elevation: 1,
            }}
          >
            {/* Folded Corner Accent */}
            <View style={{ width: '90%', height: 2.5, backgroundColor: '#2563EB', marginVertical: 1.5, borderRadius: 1 }} />
            <View style={{ width: '65%', height: 2, backgroundColor: '#B58A45', marginVertical: 1.5, borderRadius: 1 }} />
            <View style={{ width: '78%', height: 2, backgroundColor: '#64748B', marginVertical: 1.5, borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'contracts':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.88,
              height: size * 0.96,
              backgroundColor: '#803160',
              borderRadius: 6,
              padding: 3.5,
              justifyContent: 'space-around',
              borderWidth: 1,
              borderColor: '#B58A45',
              elevation: 2,
            }}
          >
            <View style={{ width: '75%', height: 2, backgroundColor: '#FAF5EA', borderRadius: 1 }} />
            <View style={{ width: '85%', height: 2, backgroundColor: '#FDE68A', borderRadius: 1 }} />
            <View style={{ width: '55%', height: 2, backgroundColor: '#FAF5EA', borderRadius: 1 }} />
            {/* Wax Seal Gold Stamp */}
            <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#B58A45', alignSelf: 'flex-end', borderWidth: 0.5, borderColor: '#FFFFFF' }} />
          </View>
        </View>
      );

    case 'feedback':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <Text style={{ fontSize: size * 0.95, color: '#B58A45', fontWeight: '900', lineHeight: size }}>★</Text>
        </View>
      );

    case 'settings':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.86,
              height: size * 0.86,
              borderRadius: size * 0.43,
              borderWidth: 3.5,
              borderColor: '#803160',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#FAF5EA',
            }}
          >
            <View style={{ width: size * 0.28, height: size * 0.28, borderRadius: size * 0.14, backgroundColor: '#B58A45' }} />
          </View>
        </View>
      );

    case 'support':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.92,
              height: size * 0.76,
              backgroundColor: '#E11D48',
              borderRadius: 7,
              alignItems: 'center',
              justifyContent: 'center',
              elevation: 2,
              shadowColor: '#E11D48',
              shadowOpacity: 0.3,
            }}
          >
            <View style={{ width: size * 0.5, height: 2.5, backgroundColor: '#FFFFFF', borderRadius: 1, marginBottom: 2.5 }} />
            <View style={{ width: size * 0.35, height: 2, backgroundColor: '#FEE2E2', borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'security':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.86,
              height: size * 0.96,
              backgroundColor: '#16A36A',
              borderTopLeftRadius: 6,
              borderTopRightRadius: 6,
              borderBottomLeftRadius: size * 0.43,
              borderBottomRightRadius: size * 0.43,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1.5,
              borderColor: '#B58A45', // Gold rimmed badge
              elevation: 2,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontSize: size * 0.55, fontWeight: '900' }}>✓</Text>
          </View>
        </View>
      );

    case 'chart':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: size * 0.9,
              height: size * 0.85,
              borderLeftWidth: 2,
              borderBottomWidth: 2,
              borderColor: '#803160',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-around',
              paddingHorizontal: 2,
              paddingBottom: 1,
            }}
          >
            <View style={{ width: 4, height: size * 0.3, backgroundColor: '#B58A45', borderRadius: 1.5 }} />
            <View style={{ width: 4, height: size * 0.6, backgroundColor: '#16A36A', borderRadius: 1.5 }} />
            <View style={{ width: 4, height: size * 0.45, backgroundColor: '#803160', borderRadius: 1.5 }} />
            <View style={{ width: 4, height: size * 0.75, backgroundColor: '#2563EB', borderRadius: 1.5 }} />
          </View>
        </View>
      );

    case 'bell':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View style={{ width: size * 0.68, height: size * 0.62, backgroundColor: '#FFFFFF', borderTopLeftRadius: size * 0.36, borderTopRightRadius: size * 0.36 }} />
          <View style={{ width: size * 0.88, height: 3, backgroundColor: '#FFFFFF', borderRadius: 2 }} />
          <View style={{ width: size * 0.28, height: 3, backgroundColor: '#B58A45', borderRadius: 2, marginTop: 1 }} />
        </View>
      );

    case 'check':
      return (
        <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#16A36A', borderWidth: 1, borderColor: '#FAF5EA' }]}>
          <Text style={{ color: '#FFFFFF', fontSize: size * 0.65, fontWeight: '900' }}>✓</Text>
        </View>
      );

    case 'download':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View style={{ width: 3, height: size * 0.5, backgroundColor: '#803160' }} />
          <View style={{ width: 0, height: 0, borderLeftWidth: size * 0.28, borderRightWidth: size * 0.28, borderTopWidth: size * 0.28, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#803160' }} />
          <View style={{ width: size * 0.85, height: 2.5, backgroundColor: '#B58A45', marginTop: 2, borderRadius: 1 }} />
        </View>
      );

    default:
      return <View style={{ width: size, height: size, backgroundColor: '#803160', borderRadius: 4 }} />;
  }
};

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
