import { Alert } from 'react-native';
import { supabase } from './supabase';

// Razorpay is a native module - only available in development build, not Expo Go
let RazorpayCheckout: any = null;
try {
  RazorpayCheckout = require('react-native-razorpay');
} catch (e) {
  // Module not available in Expo Go - will show alert instead
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  role: 'buyer' | 'broker' | 'promoter';
  price: number; // in rupees
  pricePaise: number; // for Razorpay (in paise)
  duration_months: number;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'buyer_1month',
    name: 'Buyer Basic',
    role: 'buyer',
    price: 299,
    pricePaise: 29900,
    duration_months: 1,
    features: ['View 50 properties/month', 'Save favorites', 'Basic alerts', 'Email support'],
  },
  {
    id: 'buyer_3months',
    name: 'Buyer Pro',
    role: 'buyer',
    price: 799,
    pricePaise: 79900,
    duration_months: 3,
    features: ['Unlimited properties', 'Advanced alerts', 'Compare properties', 'Priority support'],
  },
  {
    id: 'buyer_12months',
    name: 'Buyer Premium',
    role: 'buyer',
    price: 2499,
    pricePaise: 249900,
    duration_months: 12,
    features: ['Everything in Pro', 'Verified badge', 'Direct contact with brokers', '24/7 support'],
  },
  {
    id: 'broker_3months',
    name: 'Broker Starter',
    role: 'broker',
    price: 999,
    pricePaise: 99900,
    duration_months: 3,
    features: ['Post 20 listings', 'Lead inbox', 'Chat with buyers', 'Email support'],
  },
  {
    id: 'broker_12months',
    name: 'Broker Pro',
    role: 'broker',
    price: 2999,
    pricePaise: 299900,
    duration_months: 12,
    features: ['Unlimited listings', 'Advanced analytics', 'Verified badge', 'Priority support'],
  },
  {
    id: 'promoter_3months',
    name: 'Promoter Starter',
    role: 'promoter',
    price: 1999,
    pricePaise: 199900,
    duration_months: 3,
    features: ['Post 5 projects', 'Lead inbox', 'Chat with buyers', 'Email support'],
  },
  {
    id: 'promoter_12months',
    name: 'Promoter Pro',
    role: 'promoter',
    price: 4999,
    pricePaise: 499900,
    duration_months: 12,
    features: ['Unlimited projects', 'Advanced analytics', 'Verified badge', '24/7 support'],
  },
];

export interface PaymentResult {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export async function initiateSubscription(
  planId: string,
  userName: string,
  userPhone: string,
  userEmail: string
): Promise<boolean> {
  try {
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
    if (!plan) {
      Alert.alert('Error', 'Plan not found');
      return false;
    }

    // Check if Razorpay is available (not in Expo Go)
    if (!RazorpayCheckout) {
      Alert.alert(
        'Development Mode',
        'Payment is not available in Expo Go.\n\nIn production, you can purchase:\n\n' + plan.name + '\n₹' + plan.price
      );
      // For testing: auto-record subscription in dev mode
      await recordSubscription(planId, 'dev_payment_' + Date.now());
      Alert.alert('Success', '✓ Subscription activated! (Dev mode)');
      return true;
    }

    const razorpayKey = process.env.EXPO_PUBLIC_RAZORPAY_KEY;
    if (!razorpayKey || razorpayKey === 'your_razorpay_key_id') {
      Alert.alert(
        'Payment Not Configured',
        'Razorpay is not set up yet. Please contact support.'
      );
      return false;
    }

    const options = {
      description: `${plan.name} - ${plan.duration_months} month(s)`,
      image: 'https://i.imgur.com/3g7ymMK.png',
      currency: 'INR',
      key: razorpayKey,
      amount: plan.pricePaise,
      name: 'TN Property Verify',
      prefill: {
        email: userEmail,
        contact: userPhone,
        name: userName,
      },
      theme: {
        color: '#10b981',
      },
    };

    return new Promise((resolve) => {
      RazorpayCheckout.open(options)
        .then((data: PaymentResult) => {
          recordSubscription(planId, data.razorpay_payment_id)
            .then(() => {
              Alert.alert('Success', '✓ Subscription activated!');
              resolve(true);
            })
            .catch(() => {
              Alert.alert('Error', 'Payment recorded but subscription failed');
              resolve(false);
            });
        })
        .catch((error: any) => {
          if (error.code !== 0) {
            Alert.alert('Payment Failed', error.description || 'Please try again');
          }
          resolve(false);
        });
    });
  } catch (error: any) {
    Alert.alert('Error', error.message ?? 'Failed to process payment');
    return false;
  }
}

export async function recordSubscription(
  planId: string,
  paymentId: string
): Promise<void> {
  try {
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
    if (!plan) throw new Error('Plan not found');

    const userId = (await supabase.auth.getUser()).data.user?.id;
    if (!userId) throw new Error('User not authenticated');

    const startDate = new Date();
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + plan.duration_months);

    const { error: subError } = await supabase.from('subscriptions').insert({
      user_id: userId,
      plan_id: planId,
      payment_id: paymentId,
      amount: plan.price,
      status: 'active',
      started_at: startDate.toISOString(),
      expires_at: expiresAt.toISOString(),
    });

    if (subError) throw subError;

    // Update user subscription
    await supabase
      .from('users')
      .update({
        subscription_plan: plan.id,
        subscription_expires_at: expiresAt.toISOString(),
      })
      .eq('id', userId);
  } catch (error: any) {
    console.error('Failed to record subscription:', error);
    throw error;
  }
}

export async function getActiveSubscription(userId: string) {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to fetch subscription:', error);
    return null;
  }
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('subscriptions')
      .update({ status: 'cancelled' })
      .eq('id', subscriptionId);

    if (error) throw error;

    const userId = (await supabase.auth.getUser()).data.user?.id;
    if (userId) {
      await supabase
        .from('users')
        .update({ subscription_plan: 'free' })
        .eq('id', userId);
    }
  } catch (error: any) {
    console.error('Failed to cancel subscription:', error);
    throw error;
  }
}
