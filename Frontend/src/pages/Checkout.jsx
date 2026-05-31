import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import { checkout, getUserCoupons } from "../services/shopService";
import { fetchUserProfile } from "../redux/authSlice";
import { ArrowLeft, CreditCard, Tag, DollarSign, CheckCircle2 } from "lucide-react";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  // Get product from state or use default
  const [product, setProduct] = useState(location.state?.product || { id: 1, name: "Sản phẩm mẫu", price: 100.00 });
  const [quantity, setQuantity] = useState(1);
  
  const [coupons, setCoupons] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  
  const [processing, setProcessing] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await getUserCoupons();
        if (res.success) setCoupons(res.coupons);
      } catch (err) { console.error(err); }
    };
    fetchCoupons();
  }, []);

  const calculateTotal = () => {
    let base = product.price * quantity;
    let discount = 0;
    
    if (selectedCoupon) {
      const coupon = coupons.find(c => c.code === selectedCoupon);
      if (coupon) {
        if (coupon.discountType === "PERCENT") discount += (base * coupon.discountValue) / 100;
        else discount += coupon.discountValue;
      }
    }

    if (usePoints && user?.loyaltyPoints) {
      const remaining = base - discount;
      const pointsToUse = Math.min(user.loyaltyPoints, remaining);
      if (pointsToUse > 0) {
        discount += pointsToUse;
      }
    }

    return Math.max(base - discount, 0);
  };

  const handleCheckout = async () => {
    setProcessing(true);
    try {
      const res = await checkout({
        productId: product.id,
        quantity,
        usePoints,
        couponCode: selectedCoupon
      });

      if (res.success) {
        setToastMessage("Thanh toán thành công!");
        dispatch(fetchUserProfile()); // Update points
        setTimeout(() => {
          navigate(`/product/${product.id}`); // go to product to review
        }, 2000);
      }
    } catch (err) {
      setToastMessage(err.response?.data?.message || "Lỗi thanh toán");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-left">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 flex flex-col gap-8">
        {toastMessage && (
          <div className="bg-indigo-900 border border-indigo-800 text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
            <CheckCircle2 size={18} className="text-green-400" />
            <p className="text-sm font-semibold m-0">{toastMessage}</p>
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6">
            <ArrowLeft size={16} /> Tiếp tục mua sắm
          </Link>
          <h1 className="text-2xl font-black text-gray-900 mb-6">Thanh Toán (Mock)</h1>

          <div className="flex flex-col gap-6">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
              <h2 className="text-sm font-bold text-gray-800 mb-3">Sản phẩm</h2>
              <div className="flex justify-between items-center text-sm text-gray-600">
                <span>{product.name} (x{quantity})</span>
                <span className="font-bold text-gray-900">${(product.price * quantity).toFixed(2)}</span>
              </div>
            </div>

            {/* Coupons */}
            <div className="flex flex-col gap-3">
              <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <Tag size={16} className="text-indigo-600" /> Mã giảm giá
              </label>
              <select 
                value={selectedCoupon} 
                onChange={e => setSelectedCoupon(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="">Không dùng mã</option>
                {coupons.map(c => (
                  <option key={c.id} value={c.code}>{c.code} - Giảm {c.discountType === "PERCENT" ? c.discountValue + "%" : "$" + c.discountValue}</option>
                ))}
              </select>
            </div>

            {/* Loyalty Points */}
            <div className="flex items-center justify-between bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-100 p-2 rounded-full text-indigo-600">
                  <DollarSign size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-800">Điểm tích lũy</span>
                  <span className="text-xs text-gray-500">Bạn đang có {user?.loyaltyPoints || 0} điểm</span>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={usePoints} 
                  onChange={e => setUsePoints(e.target.checked)}
                  disabled={!user?.loyaltyPoints || user.loyaltyPoints <= 0}
                  className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                <span className="text-sm font-semibold text-gray-700">Dùng điểm</span>
              </label>
            </div>

            {/* Total */}
            <div className="border-t border-gray-100 pt-4 flex justify-between items-center mt-2">
              <span className="text-lg font-bold text-gray-800">Tổng thanh toán:</span>
              <span className="text-2xl font-black text-indigo-600">${calculateTotal().toFixed(2)}</span>
            </div>

            {/* Action */}
            <button 
              onClick={handleCheckout}
              disabled={processing}
              className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex justify-center items-center gap-2 disabled:opacity-50"
            >
              <CreditCard size={20} />
              {processing ? "Đang xử lý..." : "Xác nhận Thanh toán"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
