
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import ShoppingAssistant from './components/ShoppingAssistant';
import { Product, CartItem } from './types';
import { PRODUCTS, CATEGORIES } from './constants';
import { searchProductsWithAI, editImageWithAI } from './services/geminiService';
import { 
  X, Truck, ShieldCheck, Star, MessageSquare, Store, Share2, 
  Gamepad2, Package, Smartphone, Laptop, Headphones, Monitor, Shirt, Utensils, Zap,
  PlayCircle, Image as ImageIcon, Info, BadgeCheck, Sparkles, Wand2, Loader2, RotateCcw
} from 'lucide-react';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [aiFilteredProducts, setAiFilteredProducts] = useState<Product[] | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeMedia, setActiveMedia] = useState<'image' | 'video'>('image');
  
  // AI Image Editor State
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState({
    days: '00', hours: '00', minutes: '00', seconds: '00'
  });

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const targetDate = new Date('January 5, 2026 23:59:59').getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;
      if (distance < 0) { clearInterval(interval); return; }
      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)).toString().padStart(2, '0'),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0'),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0'),
        seconds: Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0')
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const displayProducts = useMemo(() => {
    let result = aiFilteredProducts || PRODUCTS;
    if (selectedCategory) result = result.filter(p => p.category === selectedCategory);
    return result;
  }, [aiFilteredProducts, selectedCategory]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(item => item.id !== id));
  const updateQuantity = (id: string, quantity: number) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity } : item));
  };

  const handleApplyEdit = async () => {
    if (!selectedProduct || !editPrompt.trim()) return;
    setIsEditLoading(true);
    const result = await editImageWithAI(editedImageUrl || selectedProduct.image, editPrompt);
    if (result) setEditedImageUrl(result);
    setIsEditLoading(false);
    setEditPrompt('');
  };

  const resetImage = () => {
    setEditedImageUrl(null);
    setIsEditingImage(false);
  };

  const CategoryIcon = ({ cat }: { cat: string }) => {
    switch(cat) {
      case 'Smartphones': return <Smartphone size={24} />;
      case 'Laptops': return <Laptop size={24} />;
      case 'Audio': return <Headphones size={24} />;
      case 'TV & Appliances': return <Monitor size={24} />;
      case 'Clothing': return <Shirt size={24} />;
      case 'Groceries': return <Utensils size={24} />;
      case 'Gaming': return <Gamepad2 size={24} />;
      case 'Accessories': return <Zap size={24} />;
      default: return <Package size={24} />;
    }
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center overflow-hidden">
        <div className="relative flex flex-col items-center">
          <div className="w-24 h-24 bg-orange-600 rounded-3xl rotate-12 flex items-center justify-center shadow-2xl animate-bounce mb-8">
             <Smartphone size={48} className="text-white -rotate-12" />
          </div>
          <h1 className="text-6xl font-black italic tracking-tighter text-gray-900 mb-2">TOKARI</h1>
          <div className="h-1 w-12 bg-orange-600 rounded-full mb-4" />
          <p className="text-xs font-black uppercase tracking-[0.4em] text-gray-400 animate-pulse">Tech Destination</p>
        </div>
      </div>
    );
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity }}>
      <div className="min-h-screen flex flex-col bg-[#f4f4f6]">
        <Header 
          onSearch={async (q) => { 
            setIsSearching(true); 
            setSearchQuery(q); 
            const res = await searchProductsWithAI(q); 
            setAiFilteredProducts(res); 
            setIsSearching(false); 
          }} 
          onOpenCart={() => setIsCartOpen(true)} 
          onCategoryClick={(c) => { setSelectedCategory(c); setAiFilteredProducts(null); setSearchQuery(''); }} 
        />

        <main className="flex-1 pb-20 max-w-7xl mx-auto w-full px-4 mt-6">
          {/* Sale Banner */}
          <div className="w-full bg-gradient-to-r from-[#f36f21] to-[#e65100] rounded-2xl p-8 mb-10 text-white flex flex-col md:flex-row items-center justify-between overflow-hidden relative shadow-xl">
             <div className="relative z-10 space-y-4">
                <span className="inline-block bg-white/20 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Limited Offer</span>
                <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase leading-[0.9]">MEGA SALE<br/><span className="text-white/80">LIVE</span></h2>
             </div>
             <div className="relative z-10 mt-6 md:mt-0 bg-black/20 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-3 opacity-80">Sale Ends In</p>
                <div className="flex gap-4 items-center">
                   <div className="flex flex-col items-center">
                      <span className="text-3xl font-black tabular-nums">{timeLeft.days}</span>
                      <span className="text-[8px] font-bold uppercase opacity-60">Days</span>
                   </div>
                   <div className="flex flex-col items-center">
                      <span className="text-3xl font-black tabular-nums">{timeLeft.hours}</span>
                      <span className="text-[8px] font-bold uppercase opacity-60">Hrs</span>
                   </div>
                   <div className="flex flex-col items-center">
                      <span className="text-3xl font-black tabular-nums">{timeLeft.minutes}</span>
                      <span className="text-[8px] font-bold uppercase opacity-60">Mins</span>
                   </div>
                   <div className="flex flex-col items-center">
                      <span className="text-3xl font-black tabular-nums">{timeLeft.seconds}</span>
                      <span className="text-[8px] font-bold uppercase opacity-60">Secs</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Categories */}
          <div className="flex overflow-x-auto hide-scrollbar gap-4 mb-10 pb-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 flex flex-col items-center min-w-[100px] p-5 rounded-2xl border-2 transition-all group ${
                  selectedCategory === cat ? 'bg-white border-[#f36f21] text-[#f36f21] shadow-lg -translate-y-1' : 'bg-white border-transparent text-gray-400'
                }`}
              >
                <div className={`p-3 rounded-xl mb-3 transition-colors ${selectedCategory === cat ? 'bg-orange-50 text-[#f36f21]' : 'bg-gray-50'}`}>
                   <CategoryIcon cat={cat} />
                </div>
                <span className="text-[11px] font-black uppercase tracking-tighter text-center">{cat}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {displayProducts.map(p => (
              <ProductCard key={p.id} product={p} onClick={(prod) => { setSelectedProduct(prod); setActiveMedia('image'); setEditedImageUrl(null); setIsEditingImage(false); }} />
            ))}
          </div>
        </main>

        {/* PRODUCT MODAL WITH AI IMAGE EDITOR */}
        {selectedProduct && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setSelectedProduct(null)} />
            <div className="relative bg-white w-full max-w-4xl h-[94vh] sm:h-auto sm:max-h-[95vh] overflow-hidden flex flex-col sm:rounded-3xl shadow-2xl">
              
              <div className="absolute top-0 inset-x-0 h-16 flex items-center justify-between px-6 z-20">
                 <button className="p-2 bg-black/10 backdrop-blur-md rounded-full text-white" onClick={() => setSelectedProduct(null)}>
                   <X size={22} />
                 </button>
                 <button 
                  onClick={() => setIsEditingImage(!isEditingImage)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${
                    isEditingImage ? 'bg-orange-600 text-white' : 'bg-white/20 text-white backdrop-blur-md hover:bg-white/30'
                  }`}
                 >
                   <Wand2 size={16} />
                   {isEditingImage ? 'Finish Editing' : 'Magic Edit'}
                 </button>
              </div>

              <div className="flex-1 overflow-y-auto pb-24 scroll-smooth">
                <div className="relative aspect-square sm:aspect-video bg-[#fafafa] flex items-center justify-center overflow-hidden border-b border-gray-100">
                  <img 
                    src={editedImageUrl || selectedProduct.image} 
                    className={`w-full h-full object-contain p-8 transition-all duration-700 ${isEditLoading ? 'opacity-50 blur-sm scale-95' : 'opacity-100 blur-0 scale-100'}`} 
                    alt={selectedProduct.name} 
                  />
                  
                  {isEditLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/5">
                      <Loader2 size={48} className="text-orange-600 animate-spin mb-4" />
                      <p className="text-[10px] font-black uppercase text-orange-600 tracking-[0.3em]">AI is refining visuals...</p>
                    </div>
                  )}

                  {isEditingImage && (
                    <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                      <div className="relative max-w-lg mx-auto">
                        <input 
                          type="text"
                          placeholder='Try "Add a retro filter" or "Make it blue"...'
                          className="w-full bg-white/95 backdrop-blur-sm rounded-2xl py-4 pl-6 pr-14 text-sm font-medium shadow-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleApplyEdit()}
                        />
                        <button 
                          onClick={handleApplyEdit}
                          disabled={isEditLoading || !editPrompt.trim()}
                          className="absolute right-2 top-2 p-2.5 bg-orange-600 text-white rounded-xl shadow-lg disabled:opacity-50"
                        >
                          <Sparkles size={20} />
                        </button>
                      </div>
                      {editedImageUrl && (
                        <div className="mt-4 flex justify-center gap-4">
                           <button onClick={resetImage} className="flex items-center gap-2 text-white text-[10px] font-black uppercase tracking-widest bg-white/10 px-4 py-2 rounded-lg hover:bg-white/20 transition-all">
                             <RotateCcw size={14} /> Revert Original
                           </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Details Section */}
                <div className="p-6 bg-white space-y-6">
                  <div className="flex items-baseline gap-3">
                     <span className="text-4xl font-black text-[#f36f21] italic tracking-tighter">Rs. {selectedProduct.price.toLocaleString()}</span>
                     <span className="text-xs font-black text-[#f36f21] bg-orange-50 px-2 py-0.5 rounded-full">SALE PRICE</span>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 leading-tight uppercase tracking-tighter italic">
                    {selectedProduct.name}
                  </h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Brand Warranty</p>
                      <p className="text-xs font-bold text-gray-900">{selectedProduct.warranty || '12 Months'}</p>
                    </div>
                    <div className="p-5 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Vendor Status</p>
                      <p className="text-xs font-bold text-gray-900">Verified Hardware</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                     <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 flex items-center gap-2">
                        <Info size={16} /> Specs
                     </h3>
                     <div className="grid grid-cols-2 gap-4">
                        {Object.entries(selectedProduct.specs).map(([k, v]) => (
                          <div key={k} className="flex justify-between border-b py-2">
                            <span className="text-[10px] font-black text-gray-400 uppercase">{k}</span>
                            <span className="text-[11px] font-bold">{v}</span>
                          </div>
                        ))}
                     </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 inset-x-0 h-20 bg-white border-t p-6 flex items-center gap-4">
                 <button 
                  onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                  className="flex-1 bg-[#f36f21] text-white font-black text-sm h-12 rounded-xl uppercase tracking-widest shadow-lg shadow-orange-200"
                 >
                   Add to Cart
                 </button>
              </div>
            </div>
          </div>
        )}

        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        <ShoppingAssistant />
      </div>
    </CartContext.Provider>
  );
};

export default App;
