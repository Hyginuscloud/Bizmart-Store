import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  PauseCircle,
  PlayCircle,
  Trash2,
  Sparkles,
  Store,
  TrendingUp,
  Wallet,
  MessageSquare,
  Star,
  Receipt,
  Wrench,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Product, ProductCategory } from '../../types/marketplace';
import { MediaUploadField } from './MediaUploadField';
import { OrderEscrowTimeline } from '../OrderEscrowTimeline';

interface SellerDashboardTabProps {
  onSponsor: (target: { type: 'product'; id: string; title: string }) => void;
  onGoToServices: () => void;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  NGN: '₦',
  USD: '$',
  GBP: '£',
  EUR: '€',
  GHS: '₵',
  KES: 'KSh '
};

export const SellerDashboardTab: React.FC<SellerDashboardTabProps> = ({
  onSponsor,
  onGoToServices
}) => {
  const {
    currentUser,
    updateUserProfile,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    orders,
    directMessages,
    emailEnquiries,
    reviews
  } = useMarketplace();

  if (!currentUser) return null;

  const myProducts = products.filter((p) => p.sellerId === currentUser.id);
  const myProductIds = new Set(myProducts.map((p) => p.id));

  // Orders that contain at least one item owned by this seller
  const mySalesOrders = orders.filter((o) =>
    o.items.some((item) => item.product.sellerId === currentUser.id)
  );
  const mySalesTotal = mySalesOrders.reduce(
    (sum, o) =>
      sum +
      o.items
        .filter((i) => i.product.sellerId === currentUser.id)
        .reduce((s, i) => s + i.product.price * i.quantity, 0),
    0
  );
  const pendingEscrowTotal = mySalesOrders
    .filter((o) => !['Seller Paid', 'Cancelled', 'Refunded'].includes(o.escrowStatus))
    .reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((i) => i.product.sellerId === currentUser.id)
          .reduce((s, i) => s + i.product.price * i.quantity, 0),
      0
    );
  const releasedPayoutTotal = mySalesOrders
    .filter((o) => o.escrowStatus === 'Seller Paid' || o.escrowStatus === 'Release Authorized')
    .reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((i) => i.product.sellerId === currentUser.id)
          .reduce((s, i) => s + i.product.price * i.quantity, 0),
      0
    );

  const myEnquiries = directMessages.filter(
    (m) => m.receiverId === currentUser.id && (!m.itemContext || m.itemContext.type === 'product')
  );
  const myEmailEnquiries = emailEnquiries.filter(
    (e) => e.targetType === 'product' && myProductIds.has(e.targetId)
  );
  const myReviews = reviews.filter(
    (r) =>
      (r.targetOwnerId === currentUser.id && r.targetType === 'product') ||
      (r.targetId && myProductIds.has(r.targetId))
  );

  // Shop branding
  const [shopName, setShopName] = useState(currentUser.shopName || `${currentUser.name}'s Store`);
  const [shopDesc, setShopDesc] = useState(currentUser.shopDescription || '');
  const [shopSaved, setShopSaved] = useState('');

  // Product Form State (Add & Edit)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Electronics');
  const [subcategory, setSubcategory] = useState('Phones & Gadgets');
  const [condition, setCondition] = useState<Product['condition']>('Brand New');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('NGN');
  const [stock, setStock] = useState('1');
  const [brand, setBrand] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [location, setLocation] = useState(currentUser.city || '');
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [shippingCharge, setShippingCharge] = useState('0');
  const [returnPolicy, setReturnPolicy] = useState('7-day inspection & return policy');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoThumbnail, setVideoThumbnail] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isDigital, setIsDigital] = useState(false);
  const [fileFormat, setFileFormat] = useState('PDF / ZIP File');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Electronics');
    setSubcategory('General');
    setCondition('Brand New');
    setPrice('');
    setCurrency('NGN');
    setStock('1');
    setBrand('');
    setSpecifications('');
    setLocation(currentUser.city || '');
    setDeliveryAvailable(true);
    setShippingCharge('0');
    setReturnPolicy('7-day inspection & return policy');
    setDescription('');
    setImages([]);
    setVideoUrl('');
    setVideoThumbnail('');
    setYoutubeUrl('');
    setIsDigital(false);
    setFileFormat('PDF / ZIP File');
    setShowForm(false);
  };

  const openEdit = (prod: Product) => {
    setEditingId(prod.id);
    setTitle(prod.title);
    setCategory(prod.category);
    setSubcategory(prod.subcategory || prod.category);
    setCondition(prod.condition);
    setPrice(String(prod.price));
    setCurrency(prod.currency || 'NGN');
    setStock(String(prod.stock));
    setBrand(prod.brand || '');
    setSpecifications(prod.specifications || '');
    setLocation(prod.location || currentUser.city || '');
    setDeliveryAvailable(prod.deliveryAvailable !== false);
    setShippingCharge(String(prod.shippingCharge || 0));
    setReturnPolicy(prod.returnPolicy);
    setDescription(prod.description);
    setImages(prod.images || []);
    setVideoUrl(prod.videoUrl || '');
    setVideoThumbnail(prod.videoThumbnail || '');
    setYoutubeUrl(prod.youtubeUrl || '');
    setIsDigital(Boolean(prod.isDigital));
    setFileFormat(prod.fileFormat || 'PDF / ZIP File');
    setShowForm(true);
  };

  const handleRenewProduct = (prod: Product) => {
    const today = new Date().toISOString().split('T')[0];
    updateProduct(prod.id, {
      createdAt: today,
      renewedAt: today,
      isPaused: false
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price) return;
    const isDigitalProd = isDigital || category === 'Selling digital products';
    const finalImages =
      images.length > 0
        ? images
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];

    if (editingId) {
      updateProduct(editingId, {
        title: title.trim(),
        category,
        subcategory: subcategory.trim() || (isDigitalProd ? 'Digital Downloads' : category),
        condition,
        price: Number(price),
        currency,
        stock: Math.max(0, Number(stock)),
        brand: brand.trim() || currentUser.shopName || currentUser.name,
        specifications: specifications.trim() || undefined,
        location: location.trim() || currentUser.city,
        deliveryAvailable: isDigitalProd ? false : deliveryAvailable,
        shippingCharge: isDigitalProd || !deliveryAvailable ? 0 : Math.max(0, Number(shippingCharge)),
        returnPolicy: returnPolicy.trim(),
        description: description.trim(),
        images: finalImages,
        videoUrl: videoUrl || undefined,
        videoThumbnail: videoThumbnail || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        isDigital: isDigitalProd,
        fileFormat: isDigitalProd ? fileFormat : undefined
      });
    } else {
      addProduct({
        title: title.trim(),
        description: description.trim() || 'High quality product available on GlobalBizMart.',
        category,
        subcategory: subcategory.trim() || (isDigitalProd ? 'Digital Downloads' : category),
        price: Number(price),
        currency,
        condition,
        stock: Math.max(0, Number(stock)),
        brand: brand.trim() || currentUser.shopName || currentUser.name,
        specifications: specifications.trim() || undefined,
        location: location.trim() || currentUser.city,
        country: currentUser.country,
        state: currentUser.state,
        city: currentUser.city,
        deliveryAvailable: isDigitalProd ? false : deliveryAvailable,
        shippingCharge: isDigitalProd || !deliveryAvailable ? 0 : Math.max(0, Number(shippingCharge)),
        returnPolicy: returnPolicy.trim(),
        images: finalImages,
        videoUrl: videoUrl || undefined,
        videoThumbnail: videoThumbnail || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        sellerId: currentUser.id,
        sellerName: currentUser.shopName || currentUser.name,
        sellerPhone: currentUser.phone,
        sellerEmail: currentUser.email,
        sellerRating: 5.0,
        sellerVerified: currentUser.isVerified,
        isDigital: isDigitalProd,
        fileFormat: isDigitalProd ? fileFormat : undefined,
        isPaused: false
      });
    }
    resetForm();
  };

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ shopName: shopName.trim(), shopDescription: shopDesc.trim() });
    setShopSaved('Online shop branding updated!');
    setTimeout(() => setShopSaved(''), 3000);
  };

  const activeCount = myProducts.filter((p) => !p.isPaused).length;
  const pausedCount = myProducts.filter((p) => p.isPaused).length;
  const sponsoredCount = myProducts.filter((p) => p.isSponsored).length;

  return (
    <div className="space-y-6 text-xs">
      {/* Sales Analytics & Eligible Payouts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-orange-500" /> Total Sales Revenue</span>
          <p className="text-lg font-black text-orange-600 tabular-nums mt-1">₦{mySalesTotal.toLocaleString()}</p>
          <p className="text-[10px] text-slate-500">{mySalesOrders.length} order(s)</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Listings Status</span>
          <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{activeCount} Active</p>
          <p className="text-[10px] text-slate-500">{pausedCount} paused · {sponsoredCount} boosted</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1"><Wallet className="w-3.5 h-3.5 text-emerald-600" /> Eligible Payout</span>
          <p className="text-lg font-black text-emerald-600 tabular-nums mt-1">₦{releasedPayoutTotal.toLocaleString()}</p>
          <p className="text-[10px] text-slate-500">In escrow: ₦{pendingEscrowTotal.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-500">Payout Account</span>
          {currentUser.connectedPaymentAccount ? (
            <>
              <p className="font-bold text-slate-900 dark:text-white mt-1 truncate">{currentUser.connectedPaymentAccount.bankName}</p>
              <p className="text-[10px] text-slate-500 font-mono">••••{currentUser.connectedPaymentAccount.accountNumber.slice(-4)}</p>
            </>
          ) : (
            <p className="text-[11px] text-amber-600 font-semibold mt-1">Link bank in Account tab</p>
          )}
        </div>
      </div>

      {/* Online Shop Branding */}
      <form onSubmit={handleSaveShop} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Store className="w-4 h-4 text-orange-500" /> Manage My Online Shop
          </h3>
          {shopSaved && (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {shopSaved}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Shop / Business Name" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <input type="text" value={shopDesc} onChange={(e) => setShopDesc(e.target.value)} placeholder="Short tagline or description..." className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#071b49] text-white font-bold">
            Save Shop Details
          </button>
        </div>
      </form>

      {/* Listings Header & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">My Products ({myProducts.length})</h2>
          <p className="text-[11px] text-slate-500">Upload compressed high-res pictures with cropping, videos up to 60s, edit specs/prices, pause, renew, boost or delete listings.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {currentUser.roles.includes('service_provider') && (
            <button
              type="button"
              onClick={onGoToServices}
              className="px-3.5 py-2 rounded-xl border border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300 font-bold flex items-center gap-1.5 hover:bg-purple-50 dark:hover:bg-purple-950/40"
            >
              <Wrench className="w-4 h-4" /> Add Service
            </button>
          )}
          <button
            type="button"
            onClick={() => { resetForm(); setShowForm(true); }}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" /> Upload Product
          </button>
        </div>
      </div>

      {/* Add / Edit Product Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-orange-300 dark:border-orange-800 space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            {editingId ? 'Edit Product Listing' : 'Upload New Product'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product name *" className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand (e.g. Samsung, Apple, Generic)" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <select value={category} onChange={(e) => { const v = e.target.value as ProductCategory; setCategory(v); if (v === 'Selling digital products') setIsDigital(true); }} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="Electronics">Electronics</option>
              <option value="Fashion">Fashion</option>
              <option value="Home & Living">Home &amp; Living</option>
              <option value="Beauty & Personal Care">Beauty &amp; Personal Care</option>
              <option value="Food & Groceries">Food &amp; Groceries</option>
              <option value="Vehicles & Automotive">Vehicles &amp; Automotive</option>
              <option value="Baby & Children">Baby &amp; Children</option>
              <option value="Sports & Fitness">Sports &amp; Fitness</option>
              <option value="Agriculture & Farming">Agriculture &amp; Farming</option>
              <option value="Construction Materials">Construction Materials</option>
              <option value="Selling digital products">Selling digital products</option>
            </select>
            <input type="text" value={subcategory} onChange={(e) => setSubcategory(e.target.value)} placeholder="Subcategory (e.g. Smartphones)" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <select value={condition} onChange={(e) => setCondition(e.target.value as Product['condition'])} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="Brand New">Brand New</option>
              <option value="Like New">Like New</option>
              <option value="Refurbished">Refurbished</option>
              <option value="Fairly Used">Fairly Used</option>
            </select>
            <div className="flex gap-2">
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-24 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold">
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="EUR">EUR</option>
                <option value="GHS">GHS</option>
                <option value="KES">KES</option>
              </select>
              <input type="number" required min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price *" className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <input type="number" required min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Quantity in stock" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (area / city)" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            {!isDigital && deliveryAvailable && (
              <input type="number" min={0} value={shippingCharge} onChange={(e) => setShippingCharge(e.target.value)} placeholder="Shipping charge" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            )}
            <input type="text" value={returnPolicy} onChange={(e) => setReturnPolicy(e.target.value)} placeholder="Return policy" className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>

          <div className="flex flex-wrap gap-5">
            {!isDigital && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={deliveryAvailable} onChange={(e) => setDeliveryAvailable(e.target.checked)} className="accent-emerald-600" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Delivery Available</span>
              </label>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isDigital} onChange={(e) => setIsDigital(e.target.checked)} className="accent-indigo-600" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">Instant Digital Download Product</span>
            </label>
          </div>
          {isDigital && (
            <input type="text" value={fileFormat} onChange={(e) => setFileFormat(e.target.value)} placeholder="File format (e.g. PDF E-Book, ZIP Template)" className="w-full px-3 py-2 rounded-lg border border-indigo-300 bg-white dark:bg-slate-800" />
          )}

          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Product description..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <textarea rows={2} value={specifications} onChange={(e) => setSpecifications(e.target.value)} placeholder="Specifications (e.g. Color: Black, Weight: 1.2kg, Storage: 256GB, Warranty: 1 Year)..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />

          <MediaUploadField
            images={images}
            onChangeImages={setImages}
            videoUrl={videoUrl}
            onChangeVideoUrl={setVideoUrl}
            videoThumbnail={videoThumbnail}
            onChangeVideoThumbnail={setVideoThumbnail}
            youtubeUrl={youtubeUrl}
            onChangeYoutubeUrl={setYoutubeUrl}
            videoLabel="Product Video (strict max 60 seconds)"
          />

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold">
              {editingId ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      )}

      {/* Seller Listings Grid */}
      {myProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 text-center border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
          No products uploaded yet. Click &ldquo;Upload Product&rdquo; to launch your store.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myProducts.map((p) => {
            const sym = CURRENCY_SYMBOL[p.currency] || `${p.currency} `;
            return (
              <div key={p.id} className={`bg-white dark:bg-slate-900 p-4 rounded-2xl border ${p.isPaused ? 'border-amber-300 opacity-80' : 'border-slate-200 dark:border-slate-800'} flex gap-3`}>
                <img src={p.images[0]} alt={p.title} className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-100" />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-white truncate">{p.title}</h4>
                    {p.isPaused && <span className="text-[10px] font-bold text-amber-700 shrink-0">Paused</span>}
                  </div>
                  <p className="font-extrabold text-orange-600 tabular-nums">{sym}{p.price.toLocaleString()} · Qty: {p.stock}</p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {p.brand} · {p.subcategory} · Published {p.createdAt}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button type="button" onClick={() => openEdit(p)} className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px] font-bold inline-flex items-center gap-1">
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button type="button" onClick={() => updateProduct(p.id, { isPaused: !p.isPaused })} className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-amber-100 text-[10px] font-bold inline-flex items-center gap-1">
                      {p.isPaused ? <PlayCircle className="w-3 h-3 text-emerald-600" /> : <PauseCircle className="w-3 h-3 text-amber-600" />}
                      {p.isPaused ? 'Resume' : 'Pause'}
                    </button>
                    <button type="button" onClick={() => handleRenewProduct(p)} className="px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold inline-flex items-center gap-1" title="Renew listing date to today">
                      <RefreshCw className="w-3 h-3" /> Renew
                    </button>
                    <button type="button" onClick={() => onSponsor({ type: 'product', id: p.id, title: p.title })} className={`px-2 py-1 rounded text-[10px] font-bold inline-flex items-center gap-1 ${p.isSponsored ? 'bg-amber-100 text-amber-800' : 'bg-orange-50 text-orange-700 hover:bg-orange-100'}`}>
                      <Sparkles className="w-3 h-3" /> {p.isSponsored ? 'Boosted' : 'Boost'}
                    </button>
                    <button type="button" onClick={() => deleteProduct(p.id)} className="px-2 py-1 rounded text-red-600 hover:bg-red-50 text-[10px] font-bold inline-flex items-center gap-1">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sales Orders / Transactions & Customer Enquiries & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Receipt className="w-4 h-4 text-orange-500" /> Seller Sales History ({mySalesOrders.length})
          </h4>
          {mySalesOrders.length === 0 ? (
            <p className="text-[11px] text-slate-500">No sales recorded yet.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {mySalesOrders.map((o) => (
                <div key={o.id} className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="font-bold">{o.orderNumber}</p>
                      <p className="text-[10px] text-slate-500">{o.buyerName} · {o.paymentMethod.replace(/_/g, ' ')}</p>
                    </div>
                    <span className="font-bold tabular-nums text-emerald-600">₦{o.subtotal.toLocaleString()}</span>
                  </div>
                  <OrderEscrowTimeline order={o} viewerRole="seller" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-blue-600" /> Customer Enquiries ({myEnquiries.length + myEmailEnquiries.length})
          </h4>
          {myEnquiries.length + myEmailEnquiries.length === 0 ? (
            <p className="text-[11px] text-slate-500">No buyer enquiries yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
              {myEnquiries.map((m) => (
                <div key={m.id} className="py-2">
                  <p className="font-bold">{m.senderName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{m.message}</p>
                </div>
              ))}
              {myEmailEnquiries.map((e) => (
                <div key={e.id} className="py-2">
                  <p className="font-bold">{e.senderName} <span className="text-[10px] text-slate-400">(Email)</span></p>
                  <p className="text-[11px] text-slate-500 truncate">{e.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500" /> Customer Reviews ({myReviews.length})
          </h4>
          {myReviews.length === 0 ? (
            <p className="text-[11px] text-slate-500">No customer reviews on your products yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
              {myReviews.map((r) => (
                <div key={r.id} className="py-2">
                  <p className="font-bold">{r.authorName} · {r.rating}★</p>
                  <p className="text-[11px] text-slate-500">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
