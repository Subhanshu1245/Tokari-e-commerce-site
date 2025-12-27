
import React, { useState, useEffect, useRef } from 'react';
import { Search, ShoppingCart, ChevronLeft, RotateCcw, MoreHorizontal, ArrowRight, Smartphone, Laptop, Headphones, Monitor, Shirt, Utensils, Gamepad2, Package, Zap } from 'lucide-react';
import { useCart } from '../App';
import { PRODUCTS, CATEGORIES } from '../constants';
import { Product } from '../types';

interface HeaderProps {
  onSearch: (query: string) => void;
  onOpenCart: () => void;
  onCategoryClick: (category: string | null) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch, onOpenCart, onCategoryClick }) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { cart } = useCart();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (value.trim().length > 1) {
      const filteredProducts = PRODUCTS.filter(p => 
        p.name.toLowerCase().includes(value.toLowerCase()) || 
        p.brand?.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);

      const filteredCategories = CATEGORIES.filter(c => 
        c.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 3);

      setSuggestions(filteredProducts);
      setCategorySuggestions(filteredCategories);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (name: string) => {
    setQuery(name);
    onSearch(name);
    setShowSuggestions(false);
  };

  const selectCategory = (cat: string) => {
    setQuery(cat);
    onCategoryClick(cat);
    setShowSuggestions(false);
  };

  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case 'Smartphones': return <Smartphone size={14} />;
      case 'Laptops': return <Laptop size={14} />;
      case 'Audio': return <Headphones size={14} />;
      case 'TV & Appliances': return <Monitor size={14} />;
      case 'Clothing': return <Shirt size={14} />;
      case 'Groceries': return <Utensils size={14} />;
      case 'Gaming': return <Gamepad2 size={14} />;
      case 'Accessories': return <Zap size={14} />;
      default: return <Package size={14} />;
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <div className="flex items-center h-14 sm:h-16 gap-2">
          {/* Back Icon */}
          <button 
            onClick={() => { onCategoryClick(null); setQuery(''); }}
            className="p-2 text-gray-700 hover:bg-gray-50 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>

          {/* Search Bar & Auto-complete */}
          <div className="flex-1 relative" ref={dropdownRef}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Search size={18} />
              </div>
              <input
                type="text"
                placeholder="Search for smartphones, gadgets, clothing..."
                className="w-full bg-gray-100 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium placeholder:text-gray-400"
                value={query}
                onChange={handleInputChange}
                onFocus={() => query.trim().length > 1 && setShowSuggestions(true)}
              />
            </form>

            {/* Auto-complete Dropdown */}
            {showSuggestions && (categorySuggestions.length > 0 || suggestions.length > 0) && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-top-2 duration-200 z-[100]">
                {categorySuggestions.length > 0 && (
                  <div className="p-2 border-b border-gray-50 bg-gray-50/30">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] px-3 py-2">Quick Categories</p>
                    {categorySuggestions.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => selectCategory(cat)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-orange-50 rounded-lg transition-all text-left group"
                      >
                        <div className="p-2 bg-white border border-gray-100 rounded-md text-gray-500 group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors shadow-sm">
                          {getCategoryIcon(cat)}
                        </div>
                        <span className="text-xs font-bold text-gray-700">{cat}</span>
                        <ArrowRight size={14} className="ml-auto opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-orange-400 transition-all" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="p-2">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] px-3 py-2">Top Matches</p>
                  {suggestions.length > 0 ? (
                    suggestions.map(p => (
                      <button 
                        key={p.id}
                        onClick={() => selectSuggestion(p.name)}
                        className="w-full flex items-center gap-4 px-3 py-3 hover:bg-gray-50 rounded-xl transition-all text-left group border border-transparent hover:border-gray-100"
                      >
                        <div className="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm group-hover:scale-105 transition-transform duration-300">
                          <img 
                            src={p.image} 
                            alt={p.name} 
                            className="w-full h-full object-cover" 
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-900 truncate mb-0.5 group-hover:text-orange-600 transition-colors">{p.name}</p>
                          <p className="text-[10px] font-black text-orange-600/70 uppercase tracking-tighter">{p.brand || p.category}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-gray-900 italic block">Rs. {p.price.toLocaleString()}</span>
                          {p.originalPrice > p.price && (
                            <span className="text-[9px] text-gray-400 line-through font-bold">Rs. {p.originalPrice.toLocaleString()}</span>
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-8 text-center">
                      <p className="text-xs text-gray-400 italic">No products found matching "{query}"</p>
                    </div>
                  )}
                </div>
                
                {query.length > 1 && (
                  <button 
                    onClick={handleSearchSubmit}
                    className="w-full bg-orange-600 p-4 text-center text-[10px] font-black text-white hover:bg-orange-700 transition-all uppercase tracking-[0.2em] shadow-inner"
                  >
                    View All Results for "{query}"
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button className="p-2 text-gray-700 hover:bg-gray-50 rounded-full transition-colors hidden sm:block">
              <RotateCcw size={20} />
            </button>
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-gray-700 hover:bg-gray-50 rounded-full transition-colors"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0 bg-orange-600 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border-2 border-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
            <button className="p-2 text-gray-700 hover:bg-gray-50 rounded-full transition-colors">
              <MoreHorizontal size={22} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
