
import React from 'react';
import { Star, ShoppingCart, Eye, ShieldCheck } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../App';

interface ProductCardProps {
  product: Product;
  onClick: (p: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const { addToCart } = useCart();

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-transparent hover:border-orange-200 flex flex-col h-full">
      <div 
        className="relative aspect-square overflow-hidden cursor-pointer bg-gray-50/50" 
        onClick={() => onClick(product)}
      >
        {/* Subtle Zoom Effect */}
        <img 
          src={product.image} 
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transform-gpu group-hover:scale-105 transition-transform duration-1000 ease-in-out will-change-transform"
          style={{ 
            imageRendering: 'auto',
            backfaceVisibility: 'hidden'
          }}
        />
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-orange-600 text-white text-[10px] font-black px-2.5 py-1 rounded shadow-lg z-10">
            -{discount}% OFF
          </span>
        )}
        
        {/* Quick View Button: Explicitly labeled for the user */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
           <button 
            onClick={(e) => { e.stopPropagation(); onClick(product); }}
            className="px-4 py-2 bg-white/95 backdrop-blur-md rounded-lg text-gray-900 font-black text-[10px] uppercase tracking-[0.2em] hover:bg-orange-600 hover:text-white transition-all shadow-2xl transform translate-y-4 group-hover:translate-y-0 duration-500 flex items-center gap-2 border border-gray-100"
           >
             <Eye size={14} strokeWidth={3} />
             Quick View
           </button>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-1.5">
          <p className="text-[10px] text-orange-600 font-black uppercase tracking-[0.2em]">{product.category}</p>
          <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{product.brand}</span>
        </div>
        
        <h3 
          className="font-bold text-gray-900 line-clamp-2 min-h-[44px] text-sm mb-2 hover:text-orange-600 transition-colors cursor-pointer leading-tight" 
          onClick={() => onClick(product)}
        >
          {product.name}
        </h3>

        {/* Engaging Description Snippet */}
        <p className="text-[11px] text-gray-500 line-clamp-2 mb-3 leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
          {product.description}
        </p>

        {/* Warranty Info Displayed on Card */}
        {product.warranty && (
          <div className="flex items-center gap-1.5 mb-2">
            <ShieldCheck size={12} className="text-green-500" />
            <span className="text-[9px] font-black text-green-600 uppercase tracking-tighter">
              {product.warranty}
            </span>
          </div>
        )}
        
        <div className="flex items-center gap-1.5 mb-4">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={14} fill={i < Math.floor(product.rating) ? 'currentColor' : 'none'} strokeWidth={2.5} />
            ))}
          </div>
          <span className="text-[11px] font-bold text-gray-400">({product.reviews})</span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
          <div className="flex flex-col">
            <span className="text-lg font-black text-gray-900 tracking-tight">Rs. {product.price.toLocaleString()}</span>
            {discount > 0 && (
              <span className="text-[11px] text-gray-400 line-through font-bold opacity-60">Rs. {product.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); addToCart(product); }}
            className="p-3 bg-gray-900 text-white rounded-xl hover:bg-orange-600 transition-all active:scale-90 shadow-xl shadow-gray-200 hover:shadow-orange-200"
            title="Add to Cart"
          >
            <ShoppingCart size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
