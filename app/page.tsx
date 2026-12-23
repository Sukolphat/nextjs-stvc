"use client";
import { useState } from "react";

const products = [
  { id: "log-cake", name: "เค้กขอนไม้คริสต์มาส", price: 280, icon: "🎄" },
  { id: "gingerbread", name: "คุกกี้ขิงเรนเดียร์", price: 130, icon: "🍪" },
  { id: "truffle", name: "ช็อกโกแลตทรัฟเฟิลแดง", price: 160, icon: "🎁" },
];

const field =
  "rounded-xl border border-amber-300/80 bg-white p-3 text-base text-slate-900 focus:border-red-700 focus:outline-none";
const main =
  "w-full rounded-xl bg-red-800 py-4 font-bold text-amber-50 shadow-sm transition active:scale-[0.99] disabled:opacity-40";

function Row({
  label,
  value,
  tone = "normal",
}: {
  label: string;
  value: number;
  tone?: "normal" | "discount" | "highlight";
}) {
  const valueStyle =
    tone === "discount"
      ? "text-emerald-700"
      : tone === "highlight"
        ? "text-red-800"
        : "text-slate-900";

  return (
    <p className="flex justify-between py-1">
      <span>{label}</span>
      <b className={valueStyle}>
        {tone === "discount" && value > 0 ? "−" : ""}
        {value.toLocaleString("th-TH")} บาท
      </b>
    </p>
  );
}

export default function Home() {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [delivery, setDelivery] = useState(false);
  const [address, setAddress] = useState("");
  const [orderId, setOrderId] = useState("");

  const error = (v?: string) => {
    if (!v) return "";
    const n = Number(v);
    if (n <= 0) return "จำนวนต้องมากกว่า 0 (ห้ามติดลบ)";
    return Number.isInteger(n) ? "" : "กรุณากรอกจำนวนเต็ม";
  };

  const items = products
    .map((p) => ({ ...p, n: Number(qty[p.id] || 0) }))
    .filter((p) => p.n > 0 && Number.isInteger(p.n));
  const total = items.reduce((s, p) => s + p.n * p.price, 0);
  const discount = total >= 500 ? Math.round(total * 10) / 100 : 0;
  const net = total - discount;
  const deposit = Math.ceil(net / 2);
  const valid =
    total > 0 &&
    !products.some((p) => error(qty[p.id])) &&
    (!delivery || address.trim() !== "");

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-red-950 via-emerald-950 to-red-950 text-slate-900">
      <main className="mx-auto max-w-[390px] space-y-4 p-4">
        <header className="rounded-2xl border border-amber-400/50 bg-red-900/90 p-4 text-amber-50 shadow">
          <p className="text-xs font-semibold tracking-wider text-amber-300">
            ❄️ MERRY CHRISTMAS EDITION ❄️
          </p>
          <h1 className="mt-0.5 text-2xl font-bold">STVC Christmas Treats</h1>
          <p className="mt-1 text-xs text-red-100">
            ครบ 500 บาท รับส่วนลด 10% · ขั้นตอนที่ {step}/3
          </p>
        </header>

        {step === 1 && (
          <>
            {products.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-amber-300/60 bg-amber-50 p-4 shadow-sm"
              >
                <label className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-3xl">
                    {p.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-emerald-950">{p.name}</b>
                    <span className="text-sm text-red-800">{p.price} บาท</span>
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="จำนวน"
                    className={`${field} w-24`}
                    value={qty[p.id] ?? ""}
                    onChange={(e) => setQty({ ...qty, [p.id]: e.target.value })}
                  />
                </label>
                {error(qty[p.id]) && (
                  <p role="alert" className="mt-2 text-sm font-medium text-red-700">
                    {error(qty[p.id])}
                  </p>
                )}
              </div>
            ))}

            <div className="space-y-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4">
              <select
                aria-label="วิธีรับสินค้า"
                className={`${field} w-full`}
                value={delivery ? "d" : "p"}
                onChange={(e) => setDelivery(e.target.value === "d")}
              >
                <option value="p">🎄 รับที่จุดจำหน่าย (หน้าวิทยาลัย)</option>
                <option value="d">🛷 บริการจัดส่งซานต้า</option>
              </select>
              {delivery && (
                <textarea
                  placeholder="ที่อยู่จัดส่งของขวัญคริสต์มาส"
                  className={`${field} w-full`}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              )}
            </div>

            <div className="rounded-2xl bg-amber-50 px-4 py-2 text-emerald-950">
              <Row label="ยอดรวมชั่วคราว" value={total} tone="highlight" />
            </div>
            <button className={main} disabled={!valid} onClick={() => setStep(2)}>
              ดูสรุปยอดคริสต์มาส
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-2xl border border-amber-300/60 bg-amber-50 p-4">
              <h2 className="mb-2 text-sm font-bold text-red-900">
                🎁 รายการของขวัญที่เลือก
              </h2>
              {items.map((p) => (
                <Row key={p.id} label={`${p.name} × ${p.n}`} value={p.n * p.price} />
              ))}
              <p className="break-words py-1 text-sm text-emerald-900">
                {delivery ? `🛷 จัดส่ง: ${address}` : "🎄 รับที่จุดจำหน่าย"}
              </p>
              <hr className="my-2 border-amber-200" />
              <Row label="ยอดรวม" value={total} />
              <Row label="ส่วนลดเทศกาล (10%)" value={discount} tone="discount" />
              <Row label="ยอดสุทธิ" value={net} tone="highlight" />
              <Row label="มัดจำ 50%" value={deposit} />
              <Row label="ยอดคงเหลือ" value={net - deposit} />
            </div>
            <button
              className={main}
              onClick={() => {
                setOrderId("XMAS-" + Date.now().toString().slice(-6));
                setStep(3);
              }}
            >
              ยืนยันคำสั่งซื้อคริสต์มาส
            </button>
            <button
              className="w-full rounded-xl border border-amber-300/60 bg-emerald-900 py-3 font-semibold text-amber-100"
              onClick={() => setStep(1)}
            >
              กลับไปแก้ไข
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-6 text-center shadow">
              <p className="text-5xl">🎅</p>
              <p className="mt-2 text-sm text-emerald-900">รหัสคำสั่งซื้อคริสต์มาส</p>
              <p className="text-2xl font-extrabold text-red-800">{orderId}</p>
              <p className="mt-2 rounded-xl bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-900">
                สถานะ: รอชำระมัดจำ {deposit.toLocaleString("th-TH")} บาท
              </p>
            </div>
            <button
              className={main}
              onClick={() => {
                setQty({});
                setDelivery(false);
                setAddress("");
                setStep(1);
              }}
            >
              สั่งรายการใหม่
            </button>
          </>
        )}
      </main>
    </div>
  );
}