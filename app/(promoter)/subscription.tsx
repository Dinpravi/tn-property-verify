import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';
import { SUBSCRIPTION_PLANS } from '../../lib/razorpay';
import { initiateSubscription } from '../../lib/razorpay';
import Button from '../../components/ui/Button';

export default function SubscriptionScreen() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const promoterPlans = SUBSCRIPTION_PLANS.filter(p => p.role === 'promoter');
  const isSubscribed = user?.subscription_plan && user.subscription_plan !== 'free';

  const handlePurchase = async (planId: string) => {
    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    const success = await initiateSubscription(
      planId,
      user.name || 'User',
      user.phone || '',
      user.email || ''
    );
    setLoading(false);

    if (success) {
      setSelectedPlan(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        {/* Header */}
        <View>
          <Text style={{ fontSize: 28, fontWeight: '800', color: Colors.gray900, marginBottom: 8 }}>
            🏗️ Promoter Plans
          </Text>
          <Text style={{ fontSize: 14, color: Colors.gray500 }}>
            {isSubscribed
              ? `Current plan: ${user.subscription_plan}`
              : 'Get more visibility for your projects'}
          </Text>
        </View>

        {/* Plans */}
        {promoterPlans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            onPress={() => setSelectedPlan(selectedPlan === plan.id ? null : plan.id)}
            style={[
              {
                borderRadius: 16,
                padding: 16,
                backgroundColor: Colors.white,
                borderWidth: 2,
                borderColor: selectedPlan === plan.id ? Colors.primary : Colors.gray200,
              },
              Shadow.sm,
            ]}
          >
            {/* Plan header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray900 }}>
                  {plan.name}
                </Text>
                <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>
                  {plan.duration_months} month{plan.duration_months > 1 ? 's' : ''}
                </Text>
              </View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: Colors.primary }}>
                ₹{plan.price}
              </Text>
            </View>

            {/* Features */}
            <View style={{ gap: 6, marginBottom: 12 }}>
              {plan.features.map((feature, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                  <Text style={{ fontSize: 14, color: Colors.primary, fontWeight: '700' }}>✓</Text>
                  <Text style={{ fontSize: 13, color: Colors.gray700, flex: 1 }}>{feature}</Text>
                </View>
              ))}
            </View>

            {/* Purchase button */}
            {selectedPlan === plan.id && (
              <Button
                title={loading ? 'Processing...' : 'Subscribe Now'}
                onPress={() => handlePurchase(plan.id)}
                loading={loading}
                fullWidth
              />
            )}
          </TouchableOpacity>
        ))}

        {/* Free plan info */}
        <View
          style={[
            {
              backgroundColor: Colors.gray100,
              borderRadius: 12,
              padding: 12,
            },
          ]}
        >
          <Text style={{ fontSize: 13, color: Colors.gray600, fontWeight: '500' }}>
            💡 <Text style={{ fontWeight: '700' }}>Free Plan:</Text> Post 1 project, basic visibility
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
