export type Dish = { id: string; name: string; description: string; price: number; category: string; veg: boolean; bestseller: boolean; spice: number; image: string; available: boolean; soldOut: boolean };
export type OrderItem = { id: string; name: string; price: number; qty: number };
export type Order = { id: string; createdAt: string; name: string; phone: string; email?: string; address?: string; city?: string; pincode?: string; type: 'delivery' | 'takeaway' | 'dine-in'; table?: string; payment: string; paymentStatus: string; items: OrderItem[]; subtotal: number; discount: number; deliveryFee: number; total: number; status: string; coupon?: string };
export type Settings = { restaurantName: string; address: string; phone: string; whatsapp: string; email: string; hours: string; instagram: string; deliveryFee: number; taxPercent: number; minOrder: number; payUpi: boolean; payQr: boolean; payRazorpay: boolean; payCash: boolean; open: boolean };

export const CATEGORIES = ['Starters', 'Dim Sum', 'Noodles', 'Rice', 'Main Course', 'Soups', 'Desserts', 'Beverages'];
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
export const SAMPLE_DISHES: Dish[] = [
  { id: 'd1', name: 'Chilli Chicken (Sample)', description: 'Wok-tossed chicken, peppers, chilli garlic sauce. Replace with your dish.', price: 299, category: 'Starters', veg: false, bestseller: true, spice: 3, image: img('photo-1603360946369-dc9bb6258143'), available: true, soldOut: false },
  { id: 'd2', name: 'Veg Hakka Noodles (Sample)', description: 'Smoky wok noodles with crunchy vegetables.', price: 199, category: 'Noodles', veg: true, bestseller: true, spice: 1, image: img('photo-1585032226651-759b368d7246'), available: true, soldOut: false },
  { id: 'd3', name: 'Chicken Dim Sum (Sample)', description: 'Steamed dumplings, chilli oil dip. 8 pieces.', price: 249, category: 'Dim Sum', veg: false, bestseller: true, spice: 1, image: img('photo-1496116218417-1a781b1c416c'), available: true, soldOut: false },
  { id: 'd4', name: 'Veg Manchurian (Sample)', description: 'Vegetable dumplings in garlic soy glaze.', price: 219, category: 'Main Course', veg: true, bestseller: false, spice: 2, image: img('photo-1512058564366-18510be2db19'), available: true, soldOut: false },
  { id: 'd5', name: 'Schezwan Fried Rice (Sample)', description: 'Fiery schezwan rice, burnt garlic.', price: 229, category: 'Rice', veg: true, bestseller: false, spice: 3, image: img('photo-1603133872878-684f208fb84b'), available: true, soldOut: false },
  { id: 'd6', name: 'Hot & Sour Soup (Sample)', description: 'Classic peppery soup with mushrooms and tofu.', price: 149, category: 'Soups', veg: true, bestseller: false, spice: 2, image: img('photo-1547592166-23ac45744acd'), available: true, soldOut: false },
  { id: 'd7', name: 'Kung Pao Chicken (Sample)', description: 'Peanuts, dry chillies, Sichuan pepper.', price: 319, category: 'Main Course', veg: false, bestseller: true, spice: 3, image: img('photo-1565557623262-b51c2513a641'), available: true, soldOut: false },
  { id: 'd8', name: 'Spring Rolls (Sample)', description: 'Crisp rolls, sweet chilli dip. 6 pieces.', price: 179, category: 'Starters', veg: true, bestseller: false, spice: 0, image: img('photo-1606525437679-037aca74a3e9'), available: true, soldOut: false },
  { id: 'd9', name: 'Dan Dan Noodles (Sample)', description: 'Chilli crisp, sesame, minced chicken.', price: 269, category: 'Noodles', veg: false, bestseller: false, spice: 3, image: img('photo-1555126634-323283e090fa'), available: true, soldOut: false },
  { id: 'd10', name: 'Honey Chilli Potato (Sample)', description: 'Crisp potato fingers, honey chilli glaze.', price: 189, category: 'Starters', veg: true, bestseller: true, spice: 2, image: img('photo-1541592106381-b31e9677c0e5'), available: true, soldOut: false },
  { id: 'd11', name: 'Mango Pudding (Sample)', description: 'Silky mango pudding with cream.', price: 129, category: 'Desserts', veg: true, bestseller: false, spice: 0, image: img('photo-1488477181946-6428a0291777'), available: true, soldOut: false },
  { id: 'd12', name: 'Virgin Mojito (Sample)', description: 'Mint, lime, soda. Zero proof.', price: 119, category: 'Beverages', veg: true, bestseller: false, spice: 0, image: img('photo-1551538827-9c037cb4f32a'), available: true, soldOut: false },
];
export const SAMPLE_COUPONS = [
  { code: 'CLUB10', type: 'percent', value: 10, minOrder: 299, maxDiscount: 150, active: true, description: '10% off above ₹299 (sample offer)' },
  { code: 'FLAT100', type: 'flat', value: 100, minOrder: 699, maxDiscount: 100, active: true, description: '₹100 off above ₹699 (sample offer)' },
  { code: 'FIRST50', type: 'flat', value: 50, minOrder: 249, maxDiscount: 50, active: true, description: '₹50 off first order above ₹249 (sample offer)' },
];
export const DEFAULT_SETTINGS: Settings = {
  restaurantName: 'THE CHINESE CLUB', address: 'Add your restaurant address in Admin → Settings', phone: 'Add phone number', whatsapp: '', email: 'Add email', hours: 'Add opening hours', instagram: '',
  deliveryFee: 40, taxPercent: 5, minOrder: 199, payUpi: true, payQr: true, payRazorpay: true, payCash: true, open: true,
};
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const ORDER_STATUSES = ['Order placed', 'Order confirmed', 'Preparing', 'Ready / Out for delivery', 'Delivered', 'Cancelled'];
