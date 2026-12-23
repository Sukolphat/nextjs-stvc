'use client';

import React, { useMemo, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import OrderSummaryCard from '@/components/OrderSummaryCard';
import ConfirmationView from '@/components/ConfirmationView';
import {
  DISCOUNT_RATE,
  DISCOUNT_THRESHOLD,
  DeliveryMethod,
  PRODUCTS,
} from '@/types/order';

type Step = 1 | 2 | 3;

const initialQuantities: Record<string, string> = PRODUCTS.reduce(
  (acc, item) => ({ ...acc, [item.id]: '0' }),
  {}
);

export default function HomePage() {
  const [step, setStep] = useState<Step>(1);
  const [quantities, setQuantities] = useState<Record<string, string>>(initialQuantities);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [formError, setFormError] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerError, setCustomerError] = useState<string>('');
  const [orderCode, setOrderCode] = useState<string>('');

  const { subtotal, totalItems, hasNegativeValue, selectedItems } = useMemo(() => {
    let sub = 0;
    let count = 0;
    let negativeFound = false;
    const items: { product: (typeof PRODUCTS)[number]; quantity: number }[] = [];

    for (const product of PRODUCTS) {
      const raw = quantities[product.id] ?? '0';
      const qty = Number(raw);

      if (raw !== '' && !Number.isNaN(qty) && qty < 0) {
        negativeFound = true;
      } else if (!Number.isNaN(qty) && qty > 0) {
        sub += qty * product.price;
        count += qty;
        items.push({ product, quantity: qty });
      }
    }

    return {
      subtotal: sub,
      totalItems: count,
      hasNegativeValue: negativeFound,
      selectedItems: items,
    };
  }, [quantities]);

  const previewDiscount =
    subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0;

  const handleQuantityChange = (id: string, value: string) => {
    setQuantities((prev) => ({ ...prev, [id]: value }));
    setFormError('');
  };

  const handleStepQuantity = (id: string, delta: number) => {
    setQuantities((prev) => {
      const current = Number(prev[id] ?? '0');
      const safeCurrent = Number.isNaN(current) ? 0 : current;
      const next = Math.max(0, safeCurrent + delta);
      return { ...prev, [id]: String(next) };
    });
    setFormError('');
  };

  const handleProceedToSummary = () => {
    if (hasNegativeValue) {
      setFormError('พบสินค้าที่ระบุจำนวนติดลบ กรุณาแก้ไขเป็นจำนวนที่ถูกต้องก่อนดำเนินการต่อ');
      return;
    }
    if (totalItems <= 0) {
      setFormError('กรุณาเลือกสินค้าอย่างน้อย 1 รายการ (จำนวนต้องมากกว่า 0)');
      return;
    }
    setFormError('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setCustomerError('กรุณากรอกชื่อผู้จองและเบอร์โทรศัพท์ให้ครบถ้วน');
      return;
    }
    setCustomerError('');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setOrderCode(`STVC-NY26-${randomNum}`);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setQuantities(initialQuantities);
    setDeliveryMethod('pickup');
    setCustomerName('');
    setCustomerPhone('');
    setFormError('');
    setCustomerError('');
    setOrderCode('');
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col bg-amber-50/60 shadow-lg">
      {/* Header + Mobile Stepper */}
      <header className="sticky top-0 z-20 bg-amber-700 px-4 py-3.5 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold leading-tight">STVC New Year Treats</h1>
            <p className="text-[11px] text-amber-100">สั่งจองเบเกอรี่เทศกาลปีใหม่</p>
          </div>
          <span className="rounded-full bg-amber-800/70 px-2.5 py-1 text-xs font-medium">
            ขั้นที่ {step}/3
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[11px]">
          {[
            { num: 1, label: '1. เลือกสินค้า' },
            { num: 2, label: '2. สรุปยอด' },
            { num: 3, label: '3. ยืนยันจอง' },
          ].map((item) => (
            <div
              key={item.num}
              className={`rounded-lg py-1 font-medium transition-colors ${
                step === item.num
                  ? 'bg-white text-amber-800'
                  : step > item.num
                    ? 'bg-amber-600 text-amber-50'
                    : 'bg-amber-800/40 text-amber-200'
              }`}
            >
              {item.label}
            </div>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-4 pb-28">
        {step === 1 && (
          <div className="space-y-4">
            {/* แถบโปรโมชัน */}
            <div className="rounded-xl border border-amber-200 bg-amber-100/80 px-3.5 py-2.5 text-xs text-amber-900">
              🎁 <strong>โปรโมชันปีใหม่:</strong> สั่งครบ ฿{DISCOUNT_THRESHOLD} ลดทันที 10%
              {previewDiscount > 0 && (
                <span className="ml-1 font-bold text-emerald-700">
                  (ประหยัดแล้ว ฿{previewDiscount.toLocaleString()})
                </span>
              )}
            </div>

            {/* ข้อความแจ้งเตือน Validation ระดับฟอร์ม */}
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                ⚠️ {formError}
              </div>
            )}

            {/* รายการสินค้า */}
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-stone-700">เลือกเมนูเบเกอรี่</h2>
              {PRODUCTS.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  rawQuantity={quantities[product.id] ?? '0'}
                  onQuantityChange={handleQuantityChange}
                  onStep={handleStepQuantity}
                />
              ))}
            </section>

            {/* ตัวเลือกวิธีรับสินค้า */}
            <section className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-bold text-stone-800">เลือกวิธีรับสินค้า</h2>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    deliveryMethod === 'pickup'
                      ? 'border-amber-600 bg-amber-50 text-amber-900 ring-1 ring-amber-600'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  <p className="text-xs font-bold">🏪 รับที่จุดจำหน่าย</p>
                  <p className="mt-0.5 text-[11px] opacity-80">ไม่มีค่าจัดส่ง (ฟรี)</p>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    deliveryMethod === 'delivery'
                      ? 'border-amber-600 bg-amber-50 text-amber-900 ring-1 ring-amber-600'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  <p className="text-xs font-bold">🚚 บริการจัดส่ง</p>
                  <p className="mt-0.5 text-[11px] opacity-80">ค่าจัดส่ง +฿50</p>
                </button>
              </div>
            </section>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleConfirmOrder} className="space-y-4">
            {/* รายการสินค้าที่เลือก */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-bold text-stone-800">รายการสินค้าที่เลือก</h2>
              <ul className="mt-2.5 divide-y divide-stone-100 text-sm">
                {selectedItems.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium text-stone-800">
                        {product.emoji} {product.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        ฿{product.price.toLocaleString()} × {quantity} {product.unit}
                      </p>
                    </div>
                    <span className="font-semibold text-stone-800">
                      ฿{(product.price * quantity).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Component สรุปยอดและเงื่อนไขส่วนลด */}
            <OrderSummaryCard
              subtotal={subtotal}
              totalItems={totalItems}
              deliveryMethod={deliveryMethod}
            />

            {/* ข้อมูลผู้สั่งจอง */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <h2 className="text-sm font-bold text-stone-800">ข้อมูลผู้สั่งจอง</h2>
              <div className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">
                    ชื่อ-นามสกุล
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setCustomerError('');
                    }}
                    placeholder="เช่น สมชาย ใจดี"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">
                    เบอร์โทรศัพท์ติดต่อ
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setCustomerError('');
                    }}
                    placeholder="เช่น 081-234-5678"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                  />
                </div>
                {customerError && (
                  <p className="text-xs font-medium text-red-600">⚠️ {customerError}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-stone-300 bg-white py-3.5 text-sm font-semibold text-stone-700 active:scale-[0.99]"
              >
                ← แก้ไขรายการ
              </button>
              <button
                type="submit"
                className="rounded-xl bg-amber-600 py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
              >
                ยืนยันคำสั่งจอง
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <ConfirmationView
            orderCode={orderCode}
            customerName={customerName}
            customerPhone={customerPhone}
            deliveryMethod={deliveryMethod}
            selectedItems={selectedItems}
            subtotal={subtotal}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Bottom Sticky Bar สำหรับหน้า 1 */}
      {step === 1 && (
        <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[390px] -translate-x-1/2 border-t border-amber-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-stone-500">ยอดสินค้า ({totalItems} ชิ้น)</p>
              <p className="text-lg font-extrabold text-amber-700">
                ฿{subtotal.toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={handleProceedToSummary}
              className="rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white shadow-sm active:scale-[0.98]"
            >
              สรุปยอดชำระ →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}