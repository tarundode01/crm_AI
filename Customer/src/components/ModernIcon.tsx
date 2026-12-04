import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

export type IconName =
  | 'home'
  | 'projects'
  | 'quotes'
  | 'billing'
  | 'calendar'
  | 'document'
  | 'contract'
  | 'star'
  | 'bell'
  | 'lightning'
  | 'check'
  | 'arrow-right'
  | 'ticket'
  | 'download'
  | 'user'
  | 'shield';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export const ModernIcon: React.FC<IconProps> = ({ name, size = 20, color = '#3B82F6' }) => {
  switch (name) {
    case 'home':
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          {/* Roof */}
          <View
            style={{
              width: 0,
              height: 0,
              borderLeftWidth: size * 0.44,
              borderRightWidth: size * 0.44,
              borderBottomWidth: size * 0.4,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: color,
            }}
          />
          {/* House body */}
          <View
            style={{
              width: size * 0.68,
              height: size * 0.45,
              backgroundColor: color,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              marginTop: -1,
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            {/* Door cutout */}
            <View
              style={{
                width: size * 0.24,
                height: size * 0.28,
                backgroundColor: '#FFFFFF',
                borderTopLeftRadius: 2,
                borderTopRightRadius: 2,
              }}
            />
          </View>
        </View>
      );

    case 'projects':
      return (
        <View
          style={{
            width: size,
            height: size,
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            paddingHorizontal: size * 0.1,
            paddingBottom: 2,
          }}
        >
          <View style={{ width: size * 0.2, height: size * 0.45, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: size * 0.2, height: size * 0.85, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: size * 0.2, height: size * 0.62, backgroundColor: color, borderRadius: 2 }} />
        </View>
      );

    case 'quotes':
      return (
        <View
          style={{
            width: size * 0.78,
            height: size,
            borderRadius: 3,
            borderWidth: 2,
            borderColor: color,
            padding: 2,
            justifyContent: 'space-around',
          }}
        >
          <View style={{ width: '80%', height: 2, backgroundColor: color, borderRadius: 1 }} />
          <View style={{ width: '60%', height: 2, backgroundColor: color, borderRadius: 1 }} />
          <View style={{ width: '70%', height: 2, backgroundColor: color, borderRadius: 1 }} />
        </View>
      );

    case 'billing':
      return (
        <View
          style={{
            width: size,
            height: size * 0.72,
            borderRadius: 4,
            backgroundColor: color,
            justifyContent: 'space-between',
            paddingVertical: 3,
          }}
        >
          <View style={{ width: '100%', height: size * 0.18, backgroundColor: '#FFFFFF', opacity: 0.35 }} />
          <View style={{ paddingHorizontal: 3 }}>
            <View style={{ width: size * 0.25, height: 3, backgroundColor: '#FFFFFF', borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'calendar':
      return (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: 4,
            borderWidth: 1.8,
            borderColor: color,
            overflow: 'hidden',
          }}
        >
          <View style={{ width: '100%', height: size * 0.3, backgroundColor: color }} />
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', padding: 2, justifyContent: 'space-between' }}>
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'document':
      return (
        <View
          style={{
            width: size * 0.78,
            height: size,
            borderRadius: 3,
            borderWidth: 1.8,
            borderColor: color,
            padding: 3,
            justifyContent: 'center',
          }}
        >
          <View style={{ width: '100%', height: 2, backgroundColor: color, marginVertical: 1, borderRadius: 1 }} />
          <View style={{ width: '70%', height: 2, backgroundColor: color, marginVertical: 1, borderRadius: 1 }} />
          <View style={{ width: '90%', height: 2, backgroundColor: color, marginVertical: 1, borderRadius: 1 }} />
        </View>
      );

    case 'contract':
      return (
        <View
          style={{
            width: size * 0.85,
            height: size,
            borderRadius: 4,
            backgroundColor: color,
            opacity: 0.9,
            padding: 3,
            justifyContent: 'space-around',
          }}
        >
          <View style={{ width: '70%', height: 2, backgroundColor: '#FFFFFF', borderRadius: 1 }} />
          <View style={{ width: '85%', height: 2, backgroundColor: '#FFFFFF', borderRadius: 1 }} />
          <View style={{ width: '50%', height: 2, backgroundColor: '#FFFFFF', borderRadius: 1 }} />
        </View>
      );

    case 'star':
      return (
        <Text style={{ fontSize: size, color: color, lineHeight: size, fontWeight: '700' }}>★</Text>
      );

    case 'bell':
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: size * 0.65,
              height: size * 0.6,
              backgroundColor: color,
              borderTopLeftRadius: size * 0.35,
              borderTopRightRadius: size * 0.35,
            }}
          />
          <View style={{ width: size * 0.85, height: 2.5, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: size * 0.25, height: 2.5, backgroundColor: color, borderRadius: 2, marginTop: 1 }} />
        </View>
      );

    case 'lightning':
      return (
        <Text style={{ fontSize: size, color: color, fontWeight: '900', lineHeight: size + 2 }}>⚡</Text>
      );

    case 'check':
      return (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontSize: size * 0.65, fontWeight: '800', lineHeight: size * 0.75 }}>✓</Text>
        </View>
      );

    case 'arrow-right':
      return (
        <Text style={{ fontSize: size, color: color, fontWeight: '600' }}>›</Text>
      );

    case 'ticket':
      return (
        <View
          style={{
            width: size,
            height: size * 0.65,
            borderRadius: 3,
            borderWidth: 1.8,
            borderColor: color,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 2,
          }}
        >
          <View style={{ width: 2, height: '70%', backgroundColor: color }} />
          <View style={{ width: '60%', height: 2, backgroundColor: color }} />
        </View>
      );

    case 'download':
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 2.5, height: size * 0.5, backgroundColor: color }} />
          <View
            style={{
              width: 0,
              height: 0,
              borderLeftWidth: size * 0.25,
              borderRightWidth: size * 0.25,
              borderTopWidth: size * 0.25,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderTopColor: color,
            }}
          />
          <View style={{ width: size * 0.8, height: 2, backgroundColor: color, marginTop: 2, borderRadius: 1 }} />
        </View>
      );

    case 'user':
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: size * 0.4, height: size * 0.4, borderRadius: size * 0.2, backgroundColor: color }} />
          <View
            style={{
              width: size * 0.75,
              height: size * 0.4,
              backgroundColor: color,
              borderTopLeftRadius: size * 0.35,
              borderTopRightRadius: size * 0.35,
              marginTop: 1,
            }}
          />
        </View>
      );

    case 'shield':
      return (
        <View
          style={{
            width: size * 0.8,
            height: size,
            backgroundColor: color,
            borderTopLeftRadius: 4,
            borderTopRightRadius: 4,
            borderBottomLeftRadius: size * 0.4,
            borderBottomRightRadius: size * 0.4,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: size * 0.5, fontWeight: '900' }}>✓</Text>
        </View>
      );

    default:
      return <View style={{ width: size, height: size, backgroundColor: color, borderRadius: 2 }} />;
  }
};
