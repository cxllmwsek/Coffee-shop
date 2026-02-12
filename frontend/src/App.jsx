import React, { useState, useEffect } from 'react';
import { 
  Coffee, ShoppingCart, User, Home, QrCode, CreditCard, 
  ChevronRight, CheckCircle, Package, Clock, MapPin, 
  LogOut, Plus, Minus, X, Trash2, Search, Bell, 
  TrendingUp, Box, Users, Settings, Smartphone, Receipt, AlertCircle
} from 'lucide-react';

// --- THEME COLORS ---
const COLORS = {
  brown: '#3B2A24', // Primary Dark Brown
  cream: '#F5E6D3', // Background Cream
  white: '#FFFFFF', // Surface White
  error: '#DC2626', // Validation Error
  success: '#16A34A', // Success State
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
};

// --- MOCK DATA ---
const MENU_ITEMS = [
  { id: 1, name: 'อเมริกาโน่ (Americano)', price: 75, category: 'coffee', image: 'https://images.unsplash.com/photo-1551030173-122aabc4489c?auto=format&fit=crop&q=80&w=400', stock: 50 },
  { id: 2, name: 'ลาเต้ (Latte)', price: 85, category: 'coffee', image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&q=80&w=400', stock: 45 },
  { id: 3, name: 'คาปูชิโน่ (Cappuccino)', price: 85, category: 'coffee', image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&q=80&w=400', stock: 40 },
  { id: 4, name: 'ชาเขียวมัทฉะ (Matcha Green Tea)', price: 95, category: 'tea', image: 'https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?auto=format&fit=crop&q=80&w=400', stock: 30 },
  { id: 5, name: 'ครัวซองต์เนยสด (Plain Croissant)', price: 65, category: 'bakery', image: 'https://images.unsplash.com/photo-1555507036-ab1d4075c6f1?auto=format&fit=crop&q=80&w=400', stock: 15 },
];

const INVENTORY_DATA = [
  { id: 'INV-001', name: 'เมล็ดกาแฟคั่วกลาง', sku: 'BEAN-M-01', stock: 12, unit: 'kg', min: 5, status: 'ปกติ' },
  { id: 'INV-002', name: 'นมสดพาสเจอไรซ์', sku: 'MILK-01', stock: 3, unit: 'gallons', min: 10, status: 'ใกล้หมด' },
  { id: 'INV-003', name: 'ผงมัทฉะเกรดพรีเมียม', sku: 'TEA-M-01', stock: 2, unit: 'kg', min: 1, status: 'ปกติ' },
  { id: 'INV-004', name: 'แก้วพลาสติก 16oz', sku: 'PKG-C-16', stock: 500, unit: 'pcs', min: 200, status: 'ปกติ' },
];

// --- REUSABLE COMPONENTS ---
const Button = ({ children, variant = 'primary', className = '', isLoading, ...props }) => {
  const baseStyle = "flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: `bg-[${COLORS.brown}] text-white hover:bg-opacity-90`,
    secondary: `bg-[${COLORS.cream}] text-[${COLORS.brown}] border border-[${COLORS.brown}] hover:bg-white`,
    outline: `border-2 border-[${COLORS.brown}] text-[${COLORS.brown}] hover:bg-[${COLORS.cream}]`,
    danger: `bg-red-600 text-white hover:bg-red-700`,
  };
  
  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} disabled={isLoading} {...props}>
      {isLoading ? <Loader className="animate-spin w-5 h-5 mr-2" /> : children}
    </button>
  );
};

const Input = ({ label, error, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-[#3B2A24] mb-1">{label}</label>}
    <input 
      className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#3B2A24] transition-all bg-white text-[#3B2A24] ${error ? 'border-red-500' : 'border-[#E5D5C5]'}`}
      {...props}
    />
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const Loader = ({ className = "w-6 h-6" }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b border-[#F5E6D3] bg-[#3B2A24] text-white">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 overflow-y-auto flex-1 bg-[#FFFFFF] text-[#3B2A24]">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APPLICATION ---
export default function App() {
  const [systemRole, setSystemRole] = useState('customer'); // customer, pos, admin
  const [currentUser, setCurrentUser] = useState(null); // null = guest
  
  // Shared Global State
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState(INVENTORY_DATA);

  return (
    <div className="min-h-screen bg-[#F5E6D3] text-[#3B2A24] font-sans relative pb-20 md:pb-0">
      {systemRole === 'customer' && <CustomerSystem user={currentUser} setUser={setCurrentUser} orders={orders} setOrders={setOrders} />}
      {systemRole === 'pos' && <POSSystem orders={orders} setOrders={setOrders} inventory={inventory} setInventory={setInventory} />}
      {systemRole === 'admin' && <AdminSystem orders={orders} inventory={inventory} />}

      {/* Development Role Switcher */}
      <div className="fixed bottom-4 right-4 z-[100] bg-white rounded-full shadow-lg border border-[#E5D5C5] p-1 flex gap-1">
        <button onClick={() => setSystemRole('customer')} className={`px-3 py-1 rounded-full text-xs font-bold ${systemRole === 'customer' ? 'bg-[#3B2A24] text-white' : 'text-[#3B2A24] hover:bg-[#F5E6D3]'}`}>Customer</button>
        <button onClick={() => setSystemRole('pos')} className={`px-3 py-1 rounded-full text-xs font-bold ${systemRole === 'pos' ? 'bg-[#3B2A24] text-white' : 'text-[#3B2A24] hover:bg-[#F5E6D3]'}`}>POS (Staff)</button>
        <button onClick={() => setSystemRole('admin')} className={`px-3 py-1 rounded-full text-xs font-bold ${systemRole === 'admin' ? 'bg-[#3B2A24] text-white' : 'text-[#3B2A24] hover:bg-[#F5E6D3]'}`}>Admin</button>
      </div>
    </div>
  );
}

// ==========================================
// 1. CUSTOMER SYSTEM
// ==========================================
function CustomerSystem({ user, setUser, orders, setOrders }) {
  const [activeTab, setActiveTab] = useState('menu'); // menu, cart, orders, profile
  const [cart, setCart] = useState([]);
  const [view, setView] = useState('login'); // login, register, app

  useEffect(() => {
    if (user) setView('app');
    else setView('login');
  }, [user]);

  if (view === 'login') return <Login setUser={setUser} setView={setView} />;
  if (view === 'register') return <Register setUser={setUser} setView={setView} />;

  const addToCart = (item) => setCart([...cart, item]);
  
  return (
    <div className="flex flex-col min-h-screen max-w-3xl mx-auto bg-[#FFFFFF] shadow-xl relative">
      {/* Header */}
      <header className="bg-[#3B2A24] text-white p-4 sticky top-0 z-30 flex justify-between items-center rounded-b-2xl shadow-md">
        <div className="flex items-center gap-2">
          <Coffee className="w-6 h-6 text-[#F5E6D3]" />
          <h1 className="text-xl font-bold">Premium Café</h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="bg-[#CD7F32] px-2 py-1 rounded-full text-white font-medium shadow-inner">{user?.points || 0} pts</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {activeTab === 'menu' && <CustomerMenu onAddToCart={addToCart} />}
        {activeTab === 'cart' && <CustomerCart cart={cart} setCart={setCart} user={user} setOrders={setOrders} setActiveTab={setActiveTab} />}
        {activeTab === 'orders' && <CustomerOrders orders={orders.filter(o => o.userId === user.id)} />}
        {activeTab === 'profile' && <CustomerProfile user={user} setUser={setUser} />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 w-full max-w-3xl bg-white border-t border-[#F5E6D3] flex justify-around p-3 z-40 rounded-t-2xl shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <NavItem icon={<Home />} label="เมนู" active={activeTab === 'menu'} onClick={() => setActiveTab('menu')} />
        <NavItem icon={<ShoppingCart />} label="ตะกร้า" active={activeTab === 'cart'} onClick={() => setActiveTab('cart')} badge={cart.length} />
        <NavItem icon={<Receipt />} label="คำสั่งซื้อ" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
        <NavItem icon={<User />} label="สมาชิก" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
      </nav>
    </div>
  );
}

const NavItem = ({ icon, label, active, onClick, badge }) => (
  <button onClick={onClick} className={`flex flex-col items-center p-2 relative transition-colors ${active ? 'text-[#3B2A24]' : 'text-gray-400'}`}>
    {icon}
    <span className="text-[10px] mt-1 font-medium">{label}</span>
    {badge > 0 && <span className="absolute top-0 right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{badge}</span>}
  </button>
);

// --- Auth Views ---
function Login({ setUser, setView }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setUser({ id: 'CUST01', name: 'คุณลูกค้า สมมติ', email, phone: '0812345678', points: 150, tier: 'Bronze' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F5E6D3]">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-[#E5D5C5]">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-[#3B2A24] rounded-full flex items-center justify-center">
            <Coffee className="w-8 h-8 text-[#F5E6D3]" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center text-[#3B2A24] mb-6">เข้าสู่ระบบ</h2>
        <form onSubmit={handleLogin}>
          <Input label="อีเมล" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="example@email.com" />
          <Input label="รหัสผ่าน" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          <Button type="submit" className="w-full mt-4" isLoading={loading}>เข้าสู่ระบบ</Button>
        </form>
        <p className="text-center mt-6 text-sm text-gray-600">
          ยังไม่ได้เป็นสมาชิก? <button onClick={() => setView('register')} className="text-[#3B2A24] font-bold underline">สมัครสมาชิกใหม่</button>
        </p>
      </div>
    </div>
  );
}

function Register({ setUser, setView }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '', address: '', pdpa: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = Info, 2 = OTP

  const validate = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = 'กรุณากรอกชื่อ-นามสกุล';
    if (!formData.email.includes('@')) newErrors.email = 'อีเมลไม่ถูกต้อง';
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}/.test(formData.password)) {
      newErrors.password = 'รหัสผ่านต้องมี 8 ตัวอักษร, พิมพ์เล็ก, พิมพ์ใหญ่, ตัวเลข, อักขระพิเศษ';
    }
    if (!formData.pdpa) newErrors.pdpa = 'กรุณายอมรับเงื่อนไข PDPA';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) setStep(2); // Proceed to OTP
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setUser({ id: 'CUST02', name: formData.name, email: formData.email, phone: formData.phone, points: 0, tier: 'Bronze' });
      setLoading(false);
    }, 1500);
  };

  if (step === 2) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <h2 className="text-2xl font-bold text-center mb-2">ยืนยัน OTP</h2>
          <p className="text-center text-sm text-gray-500 mb-6">รหัสถูกส่งไปยังอีเมลของคุณแล้ว</p>
          <form onSubmit={handleVerifyOTP}>
            <Input label="รหัส OTP 6 หลัก" type="text" maxLength="6" required className="text-center tracking-widest text-xl" />
            <Button type="submit" className="w-full mt-4" isLoading={loading}>ยืนยันการสมัคร</Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F5E6D3] py-10">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-[#E5D5C5]">
        <h2 className="text-2xl font-bold text-center text-[#3B2A24] mb-6">สมัครสมาชิก</h2>
        <form onSubmit={handleSubmit}>
          <Input label="ชื่อ-นามสกุล" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} error={errors.name} />
          <Input label="อีเมล" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} error={errors.email} />
          <Input label="รหัสผ่าน" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} error={errors.password} />
          <Input label="เบอร์โทรศัพท์" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          <Input label="ที่อยู่จัดส่งเริ่มต้น" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
          
          <div className="mt-4 mb-6">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" className="mt-1" checked={formData.pdpa} onChange={e => setFormData({...formData, pdpa: e.target.checked})} />
              <span className="text-sm text-gray-600">ข้าพเจ้ายินยอมให้เก็บรวบรวมและใช้ข้อมูลส่วนบุคคลตามนโยบายความเป็นส่วนตัว (PDPA) สำหรับระบบสะสมคะแนนและการจัดส่ง</span>
            </label>
            {errors.pdpa && <p className="text-red-500 text-xs mt-1">{errors.pdpa}</p>}
          </div>
          
          <Button type="submit" className="w-full">ดำเนินการต่อ</Button>
        </form>
        <button onClick={() => setView('login')} className="w-full text-center mt-4 text-sm font-bold text-gray-500 hover:text-[#3B2A24]">กลับไปหน้าเข้าสู่ระบบ</button>
      </div>
    </div>
  );
}

// --- Customer Views ---
function CustomerMenu({ onAddToCart }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [options, setOptions] = useState({ sweetness: '100%', type: 'ร้อน' });

  const handleAdd = () => {
    onAddToCart({ ...selectedItem, cartId: Date.now(), options, qty: 1 });
    setSelectedItem(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><Coffee className="w-6 h-6"/> เมนูเครื่องดื่มและเบเกอรี่</h2>
      <div className="grid grid-cols-2 gap-4">
        {MENU_ITEMS.map(item => (
          <div key={item.id} className="bg-white border border-[#E5D5C5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedItem(item)}>
            <img src={item.image} alt={item.name} className="w-full h-32 object-cover" />
            <div className="p-3">
              <h3 className="font-semibold text-sm line-clamp-2 min-h-[40px]">{item.name}</h3>
              <div className="flex justify-between items-center mt-2">
                <span className="text-[#3B2A24] font-bold">฿{item.price}</span>
                <button className="bg-[#3B2A24] text-white p-1.5 rounded-full"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={!!selectedItem} onClose={() => setSelectedItem(null)} title="ปรับแต่งเครื่องดื่ม">
        {selectedItem && (
          <div className="space-y-6">
            <div className="flex gap-4">
              <img src={selectedItem.image} className="w-24 h-24 rounded-lg object-cover" />
              <div>
                <h3 className="font-bold text-lg">{selectedItem.name}</h3>
                <p className="text-[#3B2A24] font-semibold">฿{selectedItem.price}</p>
              </div>
            </div>

            {selectedItem.category !== 'bakery' && (
              <>
                <div>
                  <label className="font-medium block mb-2">ประเภท</label>
                  <div className="flex gap-2">
                    {['ร้อน', 'เย็น', 'ปั่น'].map(t => (
                      <button key={t} onClick={() => setOptions({...options, type: t})} className={`px-4 py-2 rounded-lg border text-sm flex-1 ${options.type === t ? 'bg-[#3B2A24] text-white' : 'bg-white border-[#E5D5C5]'}`}>{t}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="font-medium block mb-2">ระดับความหวาน</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['0%', '25%', '50%', '100%', '120%'].map(s => (
                      <button key={s} onClick={() => setOptions({...options, sweetness: s})} className={`px-3 py-2 rounded-lg border text-sm ${options.sweetness === s ? 'bg-[#3B2A24] text-white' : 'bg-white border-[#E5D5C5]'}`}>{s}</button>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            <Button onClick={handleAdd} className="w-full mt-4 py-3 text-lg font-bold shadow-lg">เพิ่มลงตะกร้า - ฿{selectedItem.price}</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function CustomerCart({ cart, setCart, user, setOrders, setActiveTab }) {
  const [orderType, setOrderType] = useState('pickup'); // pickup, delivery
  const [address, setAddress] = useState('123 ถ.สุขุมวิท กทม.');
  const [step, setStep] = useState('cart'); // cart, checkout, processing, success
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryFee = orderType === 'delivery' ? 30 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = () => setStep('checkout');

  const processPayment = () => {
    setStep('processing');
    setTimeout(() => {
      const newOrder = {
        id: `ORD${Date.now().toString().slice(-4)}`,
        userId: user.id,
        items: [...cart],
        total,
        type: orderType,
        status: 'Paid', // Order Flow Rule: Auto verification
        time: new Date().toLocaleTimeString(),
        earnedPoints: Math.floor(total / 10) // Rule: Points calculated from paid amount
      };
      setOrders(prev => [newOrder, ...prev]);
      setCart([]);
      setStep('success');
    }, 2000);
  };

  if (cart.length === 0 && step === 'cart') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 mt-20">
        <ShoppingCart className="w-16 h-16 mb-4 opacity-50 text-[#3B2A24]" />
        <p className="text-lg">ตะกร้าของคุณยังว่างเปล่า</p>
        <Button onClick={() => setActiveTab('menu')} className="mt-4">กลับไปเลือกเมนู</Button>
      </div>
    );
  }

  if (step === 'processing') return <div className="flex flex-col items-center justify-center h-[60vh]"><Loader className="w-12 h-12 text-[#3B2A24] animate-spin mb-4" /><h2 className="text-xl font-bold">กำลังตรวจสอบการชำระเงิน...</h2></div>;

  if (step === 'success') return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
        <CheckCircle className="w-12 h-12 text-[#16A34A]" />
      </div>
      <h2 className="text-2xl font-bold text-[#3B2A24] mb-2">ชำระเงินสำเร็จ!</h2>
      <p className="text-gray-600 mb-8">ห้องครัวกำลังเตรียมออเดอร์ของคุณ คุณได้รับ +{Math.floor(total/10)} คะแนน</p>
      <Button onClick={() => setActiveTab('orders')} className="w-full">ติดตามสถานะคำสั่งซื้อ</Button>
    </div>
  );

  return (
    <div className="pb-10">
      <h2 className="text-2xl font-bold mb-4 text-[#3B2A24]">{step === 'cart' ? 'ตะกร้าสินค้า' : 'ชำระเงิน'}</h2>
      
      {step === 'cart' && (
        <>
          <div className="space-y-3 mb-6">
            {cart.map(item => (
              <div key={item.cartId} className="flex bg-white p-3 rounded-xl shadow-sm border border-[#E5D5C5] items-center gap-3">
                <img src={item.image} className="w-16 h-16 rounded-lg object-cover" />
                <div className="flex-1">
                  <h4 className="font-bold">{item.name}</h4>
                  <p className="text-xs text-gray-500">{item.options?.type} {item.options?.sweetness && `• หวาน ${item.options.sweetness}`}</p>
                  <p className="font-bold text-[#3B2A24] mt-1">฿{item.price}</p>
                </div>
                <button onClick={() => setCart(cart.filter(i => i.cartId !== item.cartId))} className="p-2 text-red-500 hover:bg-red-50 rounded-full"><Trash2 className="w-5 h-5"/></button>
              </div>
            ))}
          </div>
          <div className="bg-[#F5E6D3] p-4 rounded-xl border border-[#E5D5C5]">
            <div className="flex justify-between font-bold text-lg"><span>ยอดรวม</span><span>฿{subtotal}</span></div>
          </div>
          <Button onClick={handleCheckout} className="w-full mt-6 py-3 text-lg font-bold shadow-lg">ดำเนินการชำระเงิน</Button>
        </>
      )}

      {step === 'checkout' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl border border-[#E5D5C5] shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2"><Package className="w-5 h-5"/> รูปแบบการรับสินค้า</h3>
            <div className="flex gap-2">
              <button onClick={() => setOrderType('pickup')} className={`flex-1 py-2 rounded-lg border font-medium ${orderType === 'pickup' ? 'bg-[#3B2A24] text-white' : 'bg-white'}`}>รับที่ร้าน</button>
              <button onClick={() => setOrderType('delivery')} className={`flex-1 py-2 rounded-lg border font-medium ${orderType === 'delivery' ? 'bg-[#3B2A24] text-white' : 'bg-white'}`}>จัดส่ง (Delivery)</button>
            </div>
            {orderType === 'delivery' && (
              <div className="mt-4 animate-fade-in">
                <Input label="ที่อยู่จัดส่ง" value={address} onChange={e => setAddress(e.target.value)} />
              </div>
            )}
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5D5C5] shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2"><CreditCard className="w-5 h-5"/> วิธีชำระเงิน</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 bg-[#F5E6D3] border-[#3B2A24]">
                <QrCode className="w-6 h-6 text-[#3B2A24]"/>
                <span className="font-medium flex-1">Thai QR Payment / PromptPay</span>
                <input type="radio" name="payment" defaultChecked className="accent-[#3B2A24]" />
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 opacity-50">
                <CreditCard className="w-6 h-6"/>
                <span className="font-medium flex-1">Credit Card (TLS 1.3)</span>
                <input type="radio" name="payment" disabled />
              </label>
            </div>
          </div>

          <div className="bg-[#3B2A24] text-white p-4 rounded-xl shadow-lg">
            <div className="flex justify-between mb-1 text-sm text-[#F5E6D3]"><span>ค่าอาหาร</span><span>฿{subtotal}</span></div>
            {orderType === 'delivery' && <div className="flex justify-between mb-1 text-sm text-[#F5E6D3]"><span>ค่าจัดส่ง</span><span>฿{deliveryFee}</span></div>}
            <div className="border-t border-white/20 my-2"></div>
            <div className="flex justify-between font-bold text-xl"><span>ยอดสุทธิ</span><span>฿{total}</span></div>
          </div>

          <Button onClick={processPayment} className="w-full py-4 text-lg font-bold shadow-xl animate-pulse-soft">ยืนยันและชำระเงิน ฿{total}</Button>
        </div>
      )}
    </div>
  );
}

function CustomerOrders({ orders }) {
  const ORDER_STEPS = ['Pending Payment', 'Paid', 'Preparing', 'Ready for Pickup', 'Out for Delivery', 'Delivered'];
  
  if (orders.length === 0) return <div className="text-center mt-20 text-gray-500">ยังไม่มีประวัติคำสั่งซื้อ</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold mb-4 text-[#3B2A24]">สถานะคำสั่งซื้อ</h2>
      {orders.map(order => {
        const currentStepIndex = ORDER_STEPS.indexOf(order.status);
        const stepsToShow = order.type === 'pickup' ? [1, 2, 3] : [1, 2, 4, 5]; // Indexes to show
        
        return (
          <div key={order.id} className="bg-white p-5 rounded-xl border border-[#E5D5C5] shadow-sm">
            <div className="flex justify-between items-center mb-4 border-b pb-3 border-[#F5E6D3]">
              <div>
                <span className="font-bold text-lg text-[#3B2A24]">ออเดอร์ #{order.id}</span>
                <p className="text-xs text-gray-500">{order.time} • {order.type === 'pickup' ? 'รับที่ร้าน' : 'จัดส่ง'}</p>
              </div>
              <span className="bg-[#F5E6D3] text-[#3B2A24] px-3 py-1 rounded-full text-xs font-bold border border-[#E5D5C5]">
                {order.status === 'Paid' ? 'รับออเดอร์แล้ว' : order.status === 'Preparing' ? 'กำลังเตรียม' : order.status === 'Ready for Pickup' ? 'รอรับที่ร้าน' : order.status === 'Out for Delivery' ? 'กำลังจัดส่ง' : order.status}
              </span>
            </div>
            
            {/* Visual Tracking */}
            <div className="relative flex justify-between mb-6 px-2 mt-6">
              <div className="absolute top-1/2 left-4 right-4 h-1 bg-gray-200 -z-10 -translate-y-1/2 rounded-full"></div>
              <div className="absolute top-1/2 left-4 h-1 bg-[#16A34A] -z-10 -translate-y-1/2 rounded-full transition-all duration-500" style={{ width: `${(stepsToShow.indexOf(currentStepIndex) / (stepsToShow.length - 1)) * 100}%` }}></div>
              
              {stepsToShow.map((stepIndex, i) => (
                <div key={stepIndex} className="flex flex-col items-center bg-white">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold transition-colors ${currentStepIndex >= stepIndex ? 'bg-[#16A34A] shadow-md' : 'bg-gray-300'}`}>
                    {currentStepIndex > stepIndex ? <CheckCircle className="w-5 h-5" /> : i+1}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 mt-4 text-sm text-gray-700">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.qty}x {item.name}</span>
                  <span>฿{item.price * item.qty}</span>
                </div>
              ))}
            </div>
            
            {/* Business Rule: Cancel only before Preparing */}
            {currentStepIndex <= 1 && (
              <button className="w-full mt-4 py-2 border border-red-500 text-red-500 rounded-lg text-sm font-bold hover:bg-red-50 transition">ยกเลิกคำสั่งซื้อ</button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function CustomerProfile({ user, setUser }) {
  // Member Dashboard Requirements
  const progress = user.points % 500; // Mock progress to next tier (500 pts/tier)
  
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-[#3B2A24] to-[#2A1E19] text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20"><User className="w-32 h-32"/></div>
        <h2 className="text-xl font-bold mb-1">{user.name}</h2>
        <p className="text-[#F5E6D3] text-sm mb-6">{user.phone}</p>
        
        <div className="flex justify-between items-end">
          <div>
            <p className="text-sm opacity-80 mb-1">คะแนนสะสม</p>
            <p className="text-4xl font-bold text-[#FFD700]">{user.points} <span className="text-sm font-normal text-white">pts</span></p>
          </div>
          <div className="text-right">
            <span className="inline-block bg-[#CD7F32] px-3 py-1 rounded-full text-sm font-bold shadow-inner">ระดับ: {user.tier}</span>
          </div>
        </div>
        
        <div className="mt-6">
          <div className="flex justify-between text-xs mb-1"><span>สู่ระดับ Silver</span><span>{progress}/500</span></div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-[#FFD700]" style={{ width: `${(progress/500)*100}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-[#E5D5C5]">
        <h3 className="font-bold mb-3 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-[#3B2A24]" /> สิทธิพิเศษของคุณ</h3>
        <div className="space-y-3">
          <div className="p-3 border rounded-lg bg-[#F5E6D3] border-[#E5D5C5] flex justify-between items-center">
            <div><p className="font-bold text-sm">รับฟรี 1 แก้วในเดือนเกิด</p><p className="text-xs text-gray-600">กดรับสิทธิ์ได้เลย</p></div>
            <Button variant="primary" className="text-xs py-1">ใช้สิทธิ์</Button>
          </div>
          <div className="p-3 border rounded-lg flex justify-between items-center opacity-60">
            <div><p className="font-bold text-sm">แลกส่วนลด 50 บาท</p><p className="text-xs text-gray-500">ใช้ 200 คะแนน</p></div>
            <Button variant="outline" className="text-xs py-1" disabled>แลก</Button>
          </div>
        </div>
      </div>

      <Button variant="danger" className="w-full" onClick={() => setUser(null)}><LogOut className="w-4 h-4 mr-2"/> ออกจากระบบ</Button>
    </div>
  );
}


// ==========================================
// 2. STAFF POS SYSTEM (Tablet Optimized)
// ==========================================
function POSSystem({ orders, setOrders, inventory, setInventory }) {
  const [cart, setCart] = useState([]);
  const [customerPhone, setCustomerPhone] = useState('');
  const [activeTab, setActiveTab] = useState('menu'); // menu, queue
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);

  // Business Rule: Auto stock deduction helper
  const deductStock = (items) => {
    let newInv = [...inventory];
    items.forEach(item => {
      // Mock deduction logic based on category
      if (item.category === 'coffee') {
         const bean = newInv.find(i => i.sku === 'BEAN-M-01');
         const cup = newInv.find(i => i.sku === 'PKG-C-16');
         if(bean) bean.stock -= 0.02; // 20g per cup
         if(cup) cup.stock -= 1;
      }
      if (item.category === 'bakery') {
        // Direct map mock
         const itemMatch = MENU_ITEMS.find(m => m.name === item.name);
         if(itemMatch) itemMatch.stock -= 1;
      }
    });
    setInventory(newInv);
  };

  const handleCheckout = () => {
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const newOrder = {
      id: `POS${Date.now().toString().slice(-4)}`,
      userId: customerPhone ? 'MEMBER' : 'WALK-IN',
      items: [...cart],
      total,
      type: 'pickup',
      status: 'Paid', // Walk-in is instantly paid at POS
      time: new Date().toLocaleTimeString(),
      earnedPoints: customerPhone ? Math.floor(total / 10) : 0
    };
    
    setOrders([newOrder, ...orders]);
    deductStock(cart);
    setCart([]);
    setCustomerPhone('');
    setPaymentModalOpen(false);
    // Real system would trigger print receipt here
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const pendingOrders = orders.filter(o => ['Paid', 'Preparing'].includes(o.status));

  return (
    <div className="flex h-screen bg-[#F5E6D3] overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <div className="w-20 bg-[#3B2A24] text-white flex flex-col items-center py-6 gap-8 shadow-xl z-20">
        <div className="bg-white/10 p-2 rounded-xl"><Coffee className="w-8 h-8" /></div>
        <nav className="flex flex-col gap-6 w-full">
          <button onClick={() => setActiveTab('menu')} className={`w-full py-3 flex justify-center border-r-4 ${activeTab === 'menu' ? 'border-[#F5E6D3] text-[#F5E6D3] bg-white/5' : 'border-transparent text-gray-400 hover:text-white'}`}><LayoutGrid /></button>
          <button onClick={() => setActiveTab('queue')} className={`w-full py-3 flex justify-center border-r-4 relative ${activeTab === 'queue' ? 'border-[#F5E6D3] text-[#F5E6D3] bg-white/5' : 'border-transparent text-gray-400 hover:text-white'}`}>
            <Bell />
            {pendingOrders.length > 0 && <span className="absolute top-2 right-4 bg-red-500 w-3 h-3 rounded-full"></span>}
          </button>
        </nav>
        <div className="mt-auto">
          <div className="w-3 h-3 bg-green-500 rounded-full mb-2 mx-auto shadow-[0_0_8px_rgba(22,163,74,0.8)]" title="Online"></div>
          <span className="text-[10px]">Staff 01</span>
        </div>
      </div>

      {activeTab === 'menu' ? (
        <>
          {/* Main Content - Menu Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            <h1 className="text-2xl font-bold mb-6 text-[#3B2A24]">ระบบสั่งซื้อหน้าร้าน (POS)</h1>
            <div className="grid grid-cols-3 lg:grid-cols-4 gap-4">
              {MENU_ITEMS.map(item => (
                <div key={item.id} onClick={() => setCart([...cart, { ...item, cartId: Date.now(), qty: 1 }])} className="bg-white rounded-xl shadow-sm border border-[#E5D5C5] overflow-hidden cursor-pointer hover:shadow-md transition transform hover:-translate-y-1 active:scale-95">
                  <div className="h-32 bg-gray-200 relative">
                    <img src={item.image} className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 bg-[#3B2A24] text-white px-2 py-1 rounded text-sm font-bold">฿{item.price}</span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-sm text-[#3B2A24] line-clamp-2 leading-tight">{item.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Sidebar - Ticket */}
          <div className="w-96 bg-white shadow-2xl flex flex-col z-10 border-l border-[#E5D5C5]">
            <div className="p-4 bg-[#3B2A24] text-white">
              <h2 className="text-xl font-bold flex items-center justify-between">
                ออเดอร์ปัจจุบัน 
                <button onClick={() => setCart([])} className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded hover:bg-red-500 hover:text-white transition">ล้างบิล</button>
              </h2>
            </div>
            
            <div className="p-4 border-b border-[#F5E6D3]">
              <div className="flex items-center gap-2 bg-[#F5E6D3] p-2 rounded-lg border border-[#E5D5C5]">
                <Smartphone className="w-5 h-5 text-[#3B2A24]" />
                <input 
                  type="text" 
                  placeholder="เบอร์โทรสมาชิก (สะสมแต้ม)" 
                  className="bg-transparent border-none focus:outline-none text-sm w-full text-[#3B2A24] placeholder-gray-500"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                />
                {customerPhone.length >= 10 && <CheckCircle className="w-5 h-5 text-green-600" />}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map(item => (
                <div key={item.cartId} className="flex justify-between items-center group">
                  <div className="flex-1">
                    <h4 className="font-bold text-sm text-[#3B2A24]">{item.name}</h4>
                    <p className="text-xs text-gray-500">฿{item.price}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">฿{item.price}</span>
                    <button onClick={() => setCart(cart.filter(i => i.cartId !== item.cartId))} className="text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 className="w-4 h-4"/></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-[#F5E6D3] border-t border-[#E5D5C5]">
              <div className="flex justify-between text-lg mb-2 text-[#3B2A24]"><span>ยอดรวม</span><span>฿{cart.reduce((s, i) => s + i.price, 0)}</span></div>
              <div className="flex justify-between text-2xl font-bold text-[#3B2A24] mb-4"><span>ยอดสุทธิ</span><span>฿{cart.reduce((s, i) => s + i.price, 0)}</span></div>
              <Button onClick={() => setPaymentModalOpen(true)} className="w-full py-4 text-xl shadow-lg" disabled={cart.length === 0}>รับชำระเงิน</Button>
            </div>
          </div>
        </>
      ) : (
        /* Queue Management Tab */
        <div className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-6 text-[#3B2A24]">จัดการคิว (Kitchen Display)</h1>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingOrders.map(order => (
              <div key={order.id} className="bg-white rounded-xl shadow-md border-l-8 border-[#CD7F32] p-4 flex flex-col">
                <div className="flex justify-between items-center mb-3 border-b pb-2">
                  <span className="font-bold text-lg">#{order.id}</span>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${order.status === 'Paid' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>{order.status}</span>
                </div>
                <div className="flex-1 space-y-1 mb-4 text-sm">
                  {order.items.map((item, idx) => <div key={idx} className="font-medium">• {item.name} {item.options?.type ? `(${item.options.type})` : ''}</div>)}
                </div>
                {order.status === 'Paid' ? (
                  <Button onClick={() => updateOrderStatus(order.id, 'Preparing')} className="w-full">เริ่มเตรียมออเดอร์</Button>
                ) : (
                  <Button onClick={() => updateOrderStatus(order.id, 'Ready for Pickup')} className="w-full bg-[#16A34A] hover:bg-green-700">เสร็จสิ้น / พร้อมเสิร์ฟ</Button>
                )}
              </div>
            ))}
            {pendingOrders.length === 0 && <div className="col-span-full text-center py-20 text-gray-500 font-bold text-xl">ไม่มีออเดอร์ค้าง</div>}
          </div>
        </div>
      )}

      {/* POS Payment Modal */}
      <Modal isOpen={isPaymentModalOpen} onClose={() => setPaymentModalOpen(false)} title="รับชำระเงิน (Payment)">
        <div className="space-y-4">
          <div className="bg-[#3B2A24] text-white text-center py-6 rounded-xl text-3xl font-bold tracking-wider">
            ฿{cart.reduce((s, i) => s + i.price, 0).toFixed(2)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button className="py-4 border-2 border-[#3B2A24] rounded-xl font-bold flex flex-col items-center gap-2 hover:bg-[#F5E6D3] transition">
              <span className="text-xl">💵</span> เงินสด
            </button>
            <button className="py-4 border-2 border-[#3B2A24] rounded-xl font-bold flex flex-col items-center gap-2 hover:bg-[#F5E6D3] transition">
              <QrCode className="w-6 h-6"/> สแกนจ่าย (QR)
            </button>
            <button className="py-4 border-2 border-gray-300 rounded-xl font-bold flex flex-col items-center gap-2 text-gray-400 bg-gray-50">
              <CreditCard className="w-6 h-6"/> บัตรเครดิต
            </button>
            <button className="py-4 border-2 border-gray-300 rounded-xl font-bold flex flex-col items-center gap-2 text-gray-400 bg-gray-50">
              <Smartphone className="w-6 h-6"/> TrueMoney
            </button>
          </div>
          <Button onClick={handleCheckout} className="w-full py-4 text-xl mt-4 bg-[#16A34A] hover:bg-green-700">ยืนยันการรับเงิน & พิมพ์ใบเสร็จ</Button>
        </div>
      </Modal>
    </div>
  );
}

const LayoutGrid = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;


// ==========================================
// 3. ADMIN & INVENTORY SYSTEM
// ==========================================
function AdminSystem({ orders, inventory }) {
  const [activeMenu, setActiveMenu] = useState('dashboard'); // dashboard, inventory, employees

  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
  const completedOrders = orders.filter(o => o.status === 'Ready for Pickup' || o.status === 'Delivered').length;

  return (
    <div className="flex h-screen bg-gray-100 font-sans text-[#3B2A24]">
      {/* Admin Sidebar */}
      <div className="w-64 bg-white shadow-xl flex flex-col z-10 border-r border-[#E5D5C5]">
        <div className="p-6 bg-[#3B2A24] text-white flex items-center gap-3">
          <Settings className="w-6 h-6" />
          <h1 className="font-bold text-lg tracking-wide">Admin System</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <AdminNavItem icon={<TrendingUp />} label="แดชบอร์ด (Dashboard)" active={activeMenu === 'dashboard'} onClick={() => setActiveMenu('dashboard')} />
          <AdminNavItem icon={<Box />} label="คลังสินค้า (Inventory)" active={activeMenu === 'inventory'} onClick={() => setActiveMenu('inventory')} />
          <AdminNavItem icon={<Users />} label="พนักงาน (Employees)" active={activeMenu === 'employees'} onClick={() => setActiveMenu('employees')} />
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {activeMenu === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-bold mb-6">ภาพรวมยอดขายวันนี้</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="ยอดขายรวม" value={`฿${totalSales.toLocaleString()}`} icon={<TrendingUp className="text-[#16A34A] w-8 h-8"/>} color="border-l-[#16A34A]" />
              <StatCard title="ออเดอร์สำเร็จ" value={completedOrders} icon={<CheckCircle className="text-blue-500 w-8 h-8"/>} color="border-l-blue-500" />
              <StatCard title="ออเดอร์รอจัดเตรียม" value={orders.length - completedOrders} icon={<Clock className="text-[#CD7F32] w-8 h-8"/>} color="border-l-[#CD7F32]" />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E5D5C5] mt-8">
              <h3 className="font-bold text-lg mb-4 border-b pb-2">ประวัติการขายล่าสุด (PDPA Compliant - Retained &lt; 1 Yr)</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F5E6D3] text-sm">
                    <th className="p-3 rounded-tl-lg">รหัสคำสั่งซื้อ</th>
                    <th className="p-3">เวลา</th>
                    <th className="p-3">ประเภท</th>
                    <th className="p-3">สถานะ</th>
                    <th className="p-3 rounded-tr-lg text-right">ยอดรวม</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map(o => (
                    <tr key={o.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3 font-medium">#{o.id}</td>
                      <td className="p-3 text-sm text-gray-500">{o.time}</td>
                      <td className="p-3">{o.type === 'pickup' ? 'หน้าร้าน' : 'เดลิเวอรี่'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${o.status.includes('Ready') || o.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{o.status}</span>
                      </td>
                      <td className="p-3 text-right font-bold text-[#3B2A24]">฿{o.total}</td>
                    </tr>
                  ))}
                  {orders.length === 0 && <tr><td colSpan="5" className="p-4 text-center text-gray-500">ไม่มีข้อมูลการขาย</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeMenu === 'inventory' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold">คลังสินค้า (Inventory)</h2>
              <Button className="flex items-center gap-2"><Plus className="w-4 h-4"/> เพิ่มวัตถุดิบ</Button>
            </div>

            {/* Alert Box for Low Stock */}
            {inventory.some(i => i.stock <= i.min) && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg flex items-start gap-3 mb-6">
                <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-red-800">แจ้งเตือนสต๊อกสินค้าต่ำ!</h4>
                  <p className="text-sm text-red-600">กรุณาสั่งซื้อวัตถุดิบเพิ่มเติมเพื่อป้องกันการหยุดชะงักของการขาย (Auto-alert system)</p>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-[#E5D5C5] overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-[#3B2A24] text-white">
                  <tr>
                    <th className="p-4">รหัส SKU</th>
                    <th className="p-4">รายการวัตถุดิบ</th>
                    <th className="p-4 text-center">คงเหลือ</th>
                    <th className="p-4 text-center">ขั้นต่ำ</th>
                    <th className="p-4">หน่วย</th>
                    <th className="p-4">สถานะ</th>
                    <th className="p-4 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {inventory.map(item => {
                    const isLow = item.stock <= item.min;
                    return (
                      <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="p-4 font-mono text-gray-500">{item.sku}</td>
                        <td className="p-4 font-bold">{item.name}</td>
                        <td className={`p-4 text-center font-bold text-lg ${isLow ? 'text-red-500' : 'text-[#3B2A24]'}`}>
                          {item.stock % 1 !== 0 ? item.stock.toFixed(2) : item.stock}
                        </td>
                        <td className="p-4 text-center text-gray-500">{item.min}</td>
                        <td className="p-4 text-gray-500">{item.unit}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${isLow ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {isLow ? 'ใกล้หมด' : 'ปกติ'}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button className="text-blue-500 hover:underline">แก้ไข</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500">* สต๊อกจะถูกหักอัตโนมัติ (Auto-deduction) เมื่อมีการกดรับชำระเงินที่หน้าร้าน (POS)</p>
          </div>
        )}

        {activeMenu === 'employees' && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Users className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-bold">ระบบจัดการพนักงาน (Role Control)</p>
            <p className="text-sm">สงวนสิทธิ์สำหรับ Admin เท่านั้น</p>
          </div>
        )}
      </div>
    </div>
  );
}

const AdminNavItem = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick} 
    className={`w-full flex items-center gap-3 p-3 rounded-lg font-medium transition-colors ${active ? 'bg-[#F5E6D3] text-[#3B2A24]' : 'text-gray-600 hover:bg-gray-50 hover:text-[#3B2A24]'}`}
  >
    {icon} {label}
  </button>
);

const StatCard = ({ title, value, icon, color }) => (
  <div className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${color} border-y border-r border-[#E5D5C5]`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-[#3B2A24]">{value}</h3>
      </div>
      <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
    </div>
  </div>
);