"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/format";
import { StorePaymentModal } from "@/components/store-payment-modal";

interface Product {
  id: number;
  name: string;
  category: "supplements" | "gear" | "services";
  priceCents: number;
  image: string;
  description: string;
  badge?: string;
}

const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Whey Protein Shake (Chocolate)",
    category: "supplements",
    priceCents: 25000,
    image: "🥤",
    description: "25g pure whey isolate post-workout shake made fresh at the studio bar.",
    badge: "Popular",
  },
  {
    id: 2,
    name: "Electrolyte Hydration Drink",
    category: "supplements",
    priceCents: 12000,
    image: "⚡",
    description: "Zero sugar hydration blend with potassium, magnesium and B vitamins.",
  },
  {
    id: 3,
    name: "FlexFit Premium Gym Towel",
    category: "gear",
    priceCents: 49900,
    image: "🧴",
    description: "Ultra-absorbent microfibre sweat towel with embroidered studio logo.",
  },
  {
    id: 4,
    name: "Monthly VIP Locker Rental",
    category: "services",
    priceCents: 79900,
    image: "🔐",
    description: "Dedicated personal locker for 30 days with combination lock provided.",
    badge: "Limited",
  },
  {
    id: 5,
    name: "FlexFit Performance Hoodie",
    category: "gear",
    priceCents: 149900,
    image: "👕",
    description: "Breathable athletic fleece hoodie designed for warm-ups and daily wear.",
  },
  {
    id: 6,
    name: "BCAAs Recovery Drink",
    category: "supplements",
    priceCents: 18000,
    image: "🧪",
    description: "Branch chain amino acids for faster muscle recovery & reduced soreness.",
  },
];

export default function StorePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [cart, setCart] = useState<{ [id: number]: number }>({});
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [orderDetails, setOrderDetails] = useState<{
    ref: string;
    method: string;
  } | null>(null);

  const addToCart = (id: number) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => {
      const copy = { ...prev };
      if (copy[id] > 1) copy[id] -= 1;
      else delete copy[id];
      return copy;
    });
  };

  const filteredProducts = PRODUCTS.filter(
    (p) => selectedCategory === "all" || p.category === selectedCategory
  );

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalCents = Object.entries(cart).reduce((sum, [id, qty]) => {
    const prod = PRODUCTS.find((p) => p.id === Number(id));
    return sum + (prod ? prod.priceCents * qty : 0);
  }, 0);

  const cartItemsList = Object.entries(cart).map(([id, qty]) => {
    const prod = PRODUCTS.find((p) => p.id === Number(id))!;
    return {
      id: prod.id,
      name: prod.name,
      priceCents: prod.priceCents,
      quantity: qty,
    };
  });

  const handlePaymentSuccess = (ref: string, method: string) => {
    setOrderDetails({ ref, method });
    setCart({});
  };

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          STUDIO STORE &amp; POS
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Studio Shop
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">
          Grab fresh post-workout shakes, gym apparel, gear, and VIP studio locker rentals.
        </p>
      </div>

      {/* Order Complete Success Banner */}
      {orderDetails && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs shadow-lg flex items-center justify-between flex-wrap gap-3 animate-in fade-in">
          <div>
            <h3 className="font-extrabold text-emerald-400 text-sm flex items-center gap-2">
              <span>🎉</span>
              <span>Payment Verified &amp; Order Placed!</span>
            </h3>
            <p className="text-slate-300 text-xs mt-0.5">
              Reference ID: <span className="font-mono text-[#ccff00] font-bold">{orderDetails.ref}</span> &bull; Payment Method: <span className="uppercase text-white font-bold">{orderDetails.method}</span>. Present at studio front desk to collect!
            </p>
          </div>
          <button
            onClick={() => setOrderDetails(null)}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-[#232738]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-[#1e2230] pb-3">
        {["all", "supplements", "gear", "services"].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition-all whitespace-nowrap ${
              selectedCategory === cat
                ? "bg-[#ccff00] text-[#090a0f] shadow-[0_0_12px_rgba(204,255,0,0.25)]"
                : "border border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white hover:border-[#2e3448]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Products Grid */}
        <div className="md:col-span-2 grid gap-5 sm:grid-cols-2">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 shadow-xl transition-all duration-300 hover:border-[#ccff00]/40 overflow-hidden"
            >
              {product.badge && (
                <span className="absolute top-4 right-4 rounded-full bg-[#ccff00]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#ccff00] border border-[#ccff00]/40">
                  {product.badge}
                </span>
              )}

              <div className="space-y-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#181b26] text-3xl border border-[#1e2230] group-hover:border-[#ccff00]/40 transition-colors">
                  {product.image}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-[#1e2230]">
                <span className="text-base font-black text-[#ccff00]">
                  {formatMoney(product.priceCents)}
                </span>
                <button
                  onClick={() => addToCart(product.id)}
                  className="rounded-xl border border-[#1e2230] bg-[#181b26] px-3.5 py-1.5 text-xs font-bold text-[#ccff00] transition hover:bg-[#ccff00] hover:text-[#090a0f] hover:border-[#ccff00]"
                >
                  + Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Summary Panel */}
        <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 h-fit space-y-4 shadow-2xl sticky top-24">
          <div className="flex items-center justify-between border-b border-[#1e2230] pb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Your Order
            </h2>
            <span className="rounded-full bg-[#181b26] px-2.5 py-0.5 text-[10px] font-bold text-slate-400 border border-[#1e2230]">
              {totalItems} items
            </span>
          </div>

          {totalItems === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">Your cart is empty.</p>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
              {Object.entries(cart).map(([id, qty]) => {
                const prod = PRODUCTS.find((p) => p.id === Number(id));
                if (!prod) return null;
                return (
                  <div key={id} className="flex items-center justify-between text-xs rounded-xl bg-[#181b26]/70 p-2.5 border border-[#1e2230]">
                    <div className="flex-1 pr-2 min-w-0">
                      <p className="font-bold text-white truncate">{prod.name}</p>
                      <p className="text-[#ccff00] font-semibold text-[11px]">
                        {formatMoney(prod.priceCents * qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => removeFromCart(prod.id)}
                        className="h-6 w-6 rounded-lg bg-[#12141c] border border-[#1e2230] text-slate-300 font-extrabold hover:bg-rose-950/60 hover:text-rose-400"
                      >
                        &minus;
                      </button>
                      <span className="w-4 text-center font-bold text-white">{qty}</span>
                      <button
                        onClick={() => addToCart(prod.id)}
                        className="h-6 w-6 rounded-lg bg-[#12141c] border border-[#1e2230] text-slate-300 font-extrabold hover:bg-[#ccff00]/20 hover:text-[#ccff00]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-[#1e2230] space-y-4">
            <div className="flex items-center justify-between text-sm font-extrabold">
              <span className="text-slate-300">Total Amount</span>
              <span className="text-base text-[#ccff00]">{formatMoney(totalCents)}</span>
            </div>

            <button
              disabled={totalItems === 0}
              onClick={() => setIsPaymentModalOpen(true)}
              className="w-full rounded-2xl bg-[#ccff00] py-3 text-xs font-extrabold text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.25)] transition-all hover:bg-[#b3e600] hover:scale-[1.02] active:scale-100 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              <span>💳</span>
              <span>Proceed to Payment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Store Payment Modal */}
      <StorePaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        items={cartItemsList}
        totalCents={totalCents}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
