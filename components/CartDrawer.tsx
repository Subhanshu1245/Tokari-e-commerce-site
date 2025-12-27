
import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, ShoppingBag, Trash2, CreditCard, Landmark, CheckCircle2, ChevronRight, Loader2, ShieldCheck, Lock } from 'lucide-react';
import { useCart } from '../App';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateQuantity } = useCart();
  const [showPayment, setShowPayment] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [selectedGateway, setSelectedGateway] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const processingMessages = [
    "Establishing secure connection...",
    `Redirecting to ${selectedGateway} gateway...`,
    "Verifying transaction with bank...",
    "Finalizing order details...",
    "Order confirmed!"
  ];

  const handleCheckout = () => {
    setShowPayment(true);
  };

  const handlePaymentSubmit = (gateway: string) => {
    setSelectedGateway(gateway);
    setIsProcessing(true);
    setProcessingStep(0);
    
    // Simulate multi-step transaction process
    const interval = setInterval(() => {
      setProcessingStep(prev => {
        if (prev >= processingMessages.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setIsProcessing(false);
            setPaymentSuccess(true);
          }, 800);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  if (!isOpen) return null;

  if (isProcessing) {
    return (
      <div className="fixed inset-0 z-[100] overflow-hidden flex items-center justify-end">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
        <div className="w-screen max-w-md bg-white h-full relative p-8 flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
           <div className={`w-24 h-24 rounded-3xl flex items-center justify-center mb-8 animate-pulse shadow-2xl ${
             selectedGateway === 'eSewa' ? 'bg-green-500' : selectedGateway === 'Khalti' ? 'bg-purple-600' : 'bg-blue-600'
           }`}>
             <span className="text-white font-black text-3xl uppercase tracking-tighter">
               {selectedGateway === 'eSewa' ? 'eS' : selectedGateway === 'Khalti' ? 'KH' : 'BANK'}
             </span>
           </div>
           
           <div className="relative mb-8">
             <div className="absolute inset-0 flex items-center justify-center">
                <Lock size={16} className="text-orange-600 animate-bounce" />
             </div>
             <Loader2 size={64} className="text-orange-100 animate-spin" strokeWidth={1} />
             <Loader2 size={64} className="text-orange-600 animate-spin absolute top-0 left-0" style={{ animationDuration: '3s' }} strokeWidth={2} />
           </div>
           
           <h2 className="text-2xl font-black text-gray-900 mb-2 italic tracking-tighter uppercase">
             {processingMessages[processingStep]}
           </h2>
           <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] max-w-[280px]">
             Do not refresh or close this window
           </p>

           <div className="mt-12 w-full max-w-[240px] bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-orange-600 transition-all duration-1000 ease-out"
                style={{ width: `${((processingStep + 1) / processingMessages.length) * 100}%` }}
              />
           </div>
           
           <div className="absolute bottom-12 flex flex-col items-center gap-4">
             <div className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-5 py-2.5 rounded-full border border-gray-100 shadow-sm">
                <ShieldCheck size={14} className="text-blue-500" />
                PCI-DSS Level 1 Compliant
             </div>
             <p className="text-[9px] text-gray-300 font-bold">Secure Payment Gateway • Tokari Inc.</p>
           </div>
        </div>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="fixed inset-0 z-[100] overflow-hidden flex items-center justify-end">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <div className="w-screen max-w-md bg-white h-full relative p-8 flex flex-col items-center justify-center text-center animate-in slide-in-from-right duration-500">
           <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6 text-green-600 shadow-inner">
             <CheckCircle2 size={56} className="animate-in zoom-in duration-500 delay-200" />
           </div>
           <h2 className="text-4xl font-black text-gray-900 mb-2 italic tracking-tighter">ORDER PLACED!</h2>
           <p className="text-gray-500 mb-10 text-sm">Thank you for shopping at Tokari. Your gadgets are being packed for fast delivery to your location.</p>
           
           <div className="w-full bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-6 mb-8 text-left relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none rotate-12">
                 <ShoppingBag size={120} />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-4 tracking-widest">Order Receipt</p>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Order ID:</span>
                <span className="text-sm font-black text-gray-900 uppercase">#TK-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600">Total Paid:</span>
                <span className="text-sm font-black text-orange-600">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 border-dotted flex justify-between">
                 <span className="text-[10px] font-black text-gray-400 uppercase">Method</span>
                 <span className="text-[10px] font-black text-gray-900 uppercase">{selectedGateway} Wallet</span>
              </div>
           </div>

           <button 
             onClick={() => { setPaymentSuccess(false); setShowPayment(false); onClose(); window.location.reload(); }}
             className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-200 active:scale-95"
           >
             Continue Shopping
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-bold flex items-center gap-2 italic tracking-tighter">
              <ShoppingBag className="text-orange-600" />
              {showPayment ? 'SELECT PAYMENT' : 'SHOPPING TOKARI'}
            </h2>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-black transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {!showPayment ? (
              cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                    <ShoppingBag size={48} className="text-gray-300" />
                  </div>
                  <h3 className="text-lg font-black italic tracking-tighter">YOUR TOKARI IS EMPTY</h3>
                  <p className="text-gray-400 text-xs uppercase tracking-widest">Start adding the latest gadgets.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-6 border-b border-gray-100 last:border-0">
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h4 className="font-bold text-sm line-clamp-1 italic">{item.name}</h4>
                        <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-[10px] text-orange-600 mt-1 uppercase font-black tracking-widest">{item.category}</p>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} className="p-1.5 hover:bg-gray-100">
                            <Minus size={12} />
                          </button>
                          <span className="px-3 py-1 text-sm font-black min-w-[32px] text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-gray-100">
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="font-black text-gray-900 italic">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )
            ) : (
              <div className="space-y-4">
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 mb-6">
                   <p className="text-xs text-orange-800 font-bold uppercase tracking-widest mb-1">Payable Amount</p>
                   <p className="text-2xl font-black text-orange-600 italic">Rs. {subtotal.toLocaleString()}</p>
                </div>

                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Choose Payment Method</p>
                
                <button 
                  onClick={() => handlePaymentSubmit('eSewa')}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border-2 border-green-500 bg-green-50 hover:bg-green-100 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md">eS</div>
                    <div className="text-left">
                      <p className="font-black text-green-900 uppercase text-sm">eSewa Wallet</p>
                      <p className="text-[10px] font-bold text-green-700">Nepal's Largest Payment Gateway</p>
                    </div>
                  </div>
                  <ChevronRight className="text-green-500 group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={() => handlePaymentSubmit('Khalti')}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border-2 border-purple-500 bg-purple-50 hover:bg-purple-100 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md">KH</div>
                    <div className="text-left">
                      <p className="font-black text-purple-900 uppercase text-sm">Khalti Wallet</p>
                      <p className="text-[10px] font-bold text-purple-700">Digital Wallet for Smart Nepal</p>
                    </div>
                  </div>
                  <ChevronRight className="text-purple-500 group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={() => handlePaymentSubmit('Mobile Banking')}
                  className="w-full flex items-center justify-between p-5 rounded-2xl border-2 border-blue-500 bg-blue-50 hover:bg-blue-100 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md">
                      <Landmark size={18} />
                    </div>
                    <div className="text-left">
                      <p className="font-black text-blue-900 uppercase text-sm">Mobile Banking</p>
                      <p className="text-[10px] font-bold text-blue-700">ConnectIPS / FonePay / All Banks</p>
                    </div>
                  </div>
                  <ChevronRight className="text-blue-500 group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={() => setShowPayment(false)}
                  className="w-full mt-6 text-center text-[10px] font-black text-gray-400 hover:text-orange-600 uppercase tracking-widest py-3 transition-colors"
                >
                  BACK TO TOKARI LIST
                </button>
              </div>
            )}
          </div>

          {cart.length > 0 && !showPayment && (
            <div className="p-6 border-t bg-white shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Total Order</span>
                <span className="text-3xl font-black text-gray-900 italic tracking-tighter">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 mb-6 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                <ShieldCheck size={14} className="text-orange-500" />
                Fast Delivery & Brand Warranty
              </div>
              <button 
                onClick={handleCheckout}
                className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-orange-600 transition-all flex items-center justify-center gap-3 mb-3 shadow-xl shadow-gray-200 hover:shadow-orange-200 active:scale-95"
              >
                Proceed to Checkout
                <CreditCard size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
