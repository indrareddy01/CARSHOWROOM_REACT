import React, { useState, useEffect } from 'react';

import CarFilters from './CarFilters';
import CarCard from './CarCard';
import CarSpecsPage from './CarSpecsPage';
import CartView from './CartView';
import CheckoutForm from './CheckoutForm';
import ReceiptPage from './ReceiptPage';

// --- INLINE HEADER COMPONENT TO PREVENT IMPORT CRASHES ---
const Header = ({ cartCount, onNavigate, currentPage }) => {
  return (
    <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        {/* Logo and Brand */}
        <div 
          onClick={() => onNavigate('home')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-11 h-11 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/30 group-hover:rotate-6 transition-transform">
            <span className="text-xl text-white">🏎️</span>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wider text-white leading-none uppercase">
              Velocity <span className="text-red-500">Motors</span>
            </h1>
            <span className="text-[10px] tracking-widest text-gray-400 font-bold uppercase mt-1 block">
              Digital Showroom Floor
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-6">
          <button 
            onClick={() => onNavigate('home')}
            className={`text-xs font-bold uppercase tracking-wider transition-colors ${
              currentPage === 'home' ? 'text-red-500' : 'text-gray-300 hover:text-white'
            }`}
          >
            Showroom
          </button>
          
          {/* Interactive Basket Button */}
          <button 
            onClick={() => onNavigate('cart')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2.5 text-xs font-black border transition-all ${
              currentPage === 'cart' 
                ? 'bg-red-600 border-red-600 text-white shadow-md' 
                : 'bg-gray-900 text-gray-300 border-gray-700 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <span>🛒 My Booking</span>
            <span className="bg-white text-gray-900 w-5 h-5 rounded-md flex items-center justify-center font-black text-[11px]">
              {cartCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
};

// --- MAIN APPLICATION INTERFACE CORE ---
const App = () => {
  const [cars, setCars] = useState([]);
  const [selectedMake, setSelectedMake] = useState('Honda');
  const [loading, setLoading] = useState(false);
  
  // Updated Navigation States: 'home' | 'specs' | 'cart' | 'checkout' | 'receipt'
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCar, setSelectedCar] = useState(null);
  const [cart, setCart] = useState([]);

  // Billing State Management
  const [customerInfo, setCustomerInfo] = useState({ name: '', email: '', phone: '', payment: 'Cash' });

  useEffect(() => {
    const fetchCarData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://vpic.nhtsa.dot.gov/api/vehicles/getmodelsformake/${selectedMake}?format=json`
        );
        const data = await response.json();
        setCars(data.Results.slice(0, 8));
      } catch (error) {
        console.error("Error loading vehicle API:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCarData();
  }, [selectedMake]);

  const addToCart = (carItem) => {
    if (!cart.find(item => item.Model_ID === carItem.Model_ID)) {
      setCart([...cart, carItem]);
      alert(`${carItem.Model_Name} added to your booking list!`);
    } else {
      alert(`${carItem.Model_Name} is already added to your booking.`);
    }
  };

  const removeFromCart = (modelId) => {
    setCart(cart.filter(item => item.Model_ID !== modelId));
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans antialiased print:bg-white print:text-black">
      
      {/* Automatically hides the header structure during paper generation printing templates */}
      <div className="print:hidden">
        <Header cartCount={cart.length} onNavigate={setCurrentPage} currentPage={currentPage} />
      </div>

      <main className="max-w-7xl mx-auto px-6 py-10">
        
        {/* SHOWROOM VIEW PAGE */}
        {currentPage === 'home' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-black uppercase tracking-wider text-white">Explore Available Fleet</h2>
                <p className="text-xs text-gray-400 mt-1">Select an automotive manufacturer to query configurations via live API server channels.</p>
              </div>
              <CarFilters selectedMake={selectedMake} setSelectedMake={setSelectedMake} />
            </div>

            {loading ? (
              <div className="flex flex-col justify-center items-center h-72 space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-b-transparent"></div>
                <p className="text-xs font-bold tracking-widest uppercase text-gray-500">Querying live vehicle databases...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cars.map((car, index) => (
                  <CarCard 
                    key={index} 
                    car={car} 
                    onViewSpecs={(chosen) => { setSelectedCar(chosen); setCurrentPage('specs'); }} 
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* DETAILED SPECIFICATIONS PAGE */}
        {currentPage === 'specs' && (
          <div className="animate-scale-up">
            <CarSpecsPage car={selectedCar} onBack={() => setCurrentPage('home')} onAddToCart={addToCart} />
          </div>
        )}

        {/* BOOKING CART VIEW PAGE */}
        {currentPage === 'cart' && (
          <div className="animate-scale-up">
            <CartView 
              cartItems={cart} 
              onRemove={removeFromCart} 
              onBack={() => setCurrentPage('home')} 
              onCheckout={() => setCurrentPage('checkout')}
            />
          </div>
        )}

        {/* CHECKOUT SUBMISSION BILLING FORM */}
        {currentPage === 'checkout' && (
          <div className="animate-scale-up">
            <CheckoutForm 
              customerInfo={customerInfo} 
              setCustomerInfo={setCustomerInfo} 
              onBack={() => setCurrentPage('cart')} 
              onOrderSubmit={() => setCurrentPage('receipt')}
            />
          </div>
        )}

        {/* FINAL PRINTABLE INVOICE RECEIPT PAGE */}
        {currentPage === 'receipt' && (
          <div className="animate-scale-up">
            <ReceiptPage 
              cartItems={cart} 
              customerInfo={customerInfo} 
              onHomeReturn={() => { clearCart(); setCurrentPage('home'); }} 
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;