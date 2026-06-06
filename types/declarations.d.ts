declare module '*.css';
declare module 'react-native-razorpay' {
  interface RazorpayOptions {
    description: string;
    image?: string;
    currency: string;
    key: string;
    amount: number;
    name: string;
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
    };
    theme?: { color?: string };
    subscription_id?: string;
  }
  interface RazorpayCheckout {
    open(options: RazorpayOptions): Promise<{
      razorpay_payment_id: string;
      razorpay_subscription_id?: string;
      razorpay_signature?: string;
    }>;
  }
  const RazorpayCheckout: RazorpayCheckout;
  export default RazorpayCheckout;
}
