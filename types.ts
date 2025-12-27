
export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  image: string;
  videoUrl?: string;
  description: string;
  features: string[];
  specs: Record<string, string>;
  isHot?: boolean;
  brand?: string;
  warranty?: string;
  soldCount?: string;
  installment?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type Category = 
  | 'Smartphones' 
  | 'Laptops' 
  | 'Audio' 
  | 'Wearables' 
  | 'Gaming' 
  | 'Accessories' 
  | 'TV & Appliances' 
  | 'Clothing' 
  | 'Groceries';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
