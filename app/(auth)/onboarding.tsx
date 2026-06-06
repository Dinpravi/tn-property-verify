import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Dimensions,
  TouchableOpacity,
  ViewToken,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import Button from '../../components/ui/Button';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🔍',
    title: 'Verify Any Property',
    titleTa: 'எந்த சொத்தையும் சரிபார்க்கவும்',
    subtitle:
      'Check RERA registration, flood zones, nearby schools, hospitals and government projects — before you invest.',
    subtitleTa:
      'RERA பதிவு, வெள்ள மண்டலங்கள், அருகிலுள்ள பள்ளிகள், மருத்துவமனைகள் மற்றும் அரசு திட்டங்களை சரிபார்க்கவும்.',
    color: '#10b981',
  },
  {
    id: '2',
    emoji: '🗺️',
    title: 'Satellite Map View',
    titleTa: 'செயற்கைக்கோள் வரைபட காட்சி',
    subtitle:
      'See the exact plot on satellite map. Check actual surroundings — not just what the promoter shows you.',
    subtitleTa:
      'செயற்கைக்கோள் வரைபடத்தில் சரியான திட்டத்தை காண்க. உண்மையான சுற்றுப்புறங்களை சரிபார்க்கவும்.',
    color: '#3b82f6',
  },
  {
    id: '3',
    emoji: '🛡️',
    title: 'Trust Score for Every Listing',
    titleTa: 'ஒவ்வொரு பட்டியலுக்கும் நம்பகத்தன்மை மதிப்பெண்',
    subtitle:
      'Our Trust Score combines RERA status, verified documents, broker ratings, and flood risk into one clear number.',
    subtitleTa:
      'எங்கள் நம்பகத்தன்மை மதிப்பெண் RERA நிலை, சரிபார்க்கப்பட்ட ஆவணங்கள், தரகர் மதிப்பீடுகளை ஒருங்கிணைக்கிறது.',
    color: '#f59e0b',
  },
];

export default function Onboarding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]) setActiveIndex(viewableItems[0].index ?? 0);
    }
  ).current;

  const goNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1 });
    } else {
      router.replace('/(auth)/login');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={{ width, flex: 1, alignItems: 'center', paddingHorizontal: 32 }}>
            {/* Illustration area */}
            <View
              style={{
                width: 200,
                height: 200,
                borderRadius: 100,
                backgroundColor: item.color + '20',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 60,
                marginBottom: 48,
              }}
            >
              <Text style={{ fontSize: 80 }}>{item.emoji}</Text>
            </View>

            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: Colors.gray900,
                textAlign: 'center',
                lineHeight: 34,
                marginBottom: 8,
              }}
            >
              {item.title}
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: Colors.gray500,
                textAlign: 'center',
                marginBottom: 8,
              }}
            >
              {item.titleTa}
            </Text>
            <Text
              style={{
                fontSize: 15,
                color: Colors.gray600,
                textAlign: 'center',
                lineHeight: 24,
                marginTop: 8,
              }}
            >
              {item.subtitle}
            </Text>
          </View>
        )}
      />

      {/* Dots + Controls */}
      <View style={{ paddingHorizontal: 32, paddingBottom: 40 }}>
        {/* Dots */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 32, gap: 8 }}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === activeIndex ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === activeIndex ? Colors.primary : Colors.gray200,
              }}
            />
          ))}
        </View>

        <Button
          title={activeIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          onPress={goNext}
          fullWidth
          size="lg"
        />

        {activeIndex < SLIDES.length - 1 && (
          <TouchableOpacity
            onPress={() => router.replace('/(auth)/login')}
            style={{ alignItems: 'center', marginTop: 16 }}
          >
            <Text style={{ fontSize: 14, color: Colors.gray400 }}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
