"use client";
import { useState } from "react";

const products = [
  { id: "cake", name: "เค้กเนยสด", price: 250, icon: "🍰" },
  { id: "cookie", name: "คุกกี้เนย", price: 120, icon: "🍪" },
  { id: "brownie", name: "บราวนี่", price: 150, icon: "🍫" },
];

const field = "rounded-xl border border-emerald-300 bg-white p-3 text-base text-slate-900";
const main = "w-full rounded-xl bg-emerald-800 py-4 font-bold text-white disabled:opacity-40";

function Row({ label, value }: { label: string; value: number }) {
  return (
    <p className="flex justify-between py-1">
      <span>{label}</span>
      <b>{value.toLocaleString("th-TH")} บาท</b>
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
    <div className="min-h-screen bg-emerald-50 text-slate-900">
      <main className="mx-auto max-w-[390px] space-y-4 p-4">
        <h1 className="text-2xl font-bold text-emerald-900">STVC New Year Treats</h1>

        {step === 1 && (
          <>
            {products.map((p) => (
              <div key={p.id} className="rounded-2xl bg-white p-4">
                <label className="flex items-center gap-3">
                  <span className="text-3xl">{p.icon}</span>
                  <span className="flex-1">
                    <b className="block">{p.name}</b>
                    {p.price} บาท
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
                  <p role="alert" className="mt-2 text-sm text-red-700">{error(qty[p.id])}</p>
                )}
              </div>
            ))}

            <select
              aria-label="วิธีรับสินค้า"
              className={`${field} w-full`}
              value={delivery ? "d" : "p"}
              onChange={(e) => setDelivery(e.target.value === "d")}
            >
              <option value="p">รับที่จุดจำหน่าย</option>
              <option value="d">จัดส่ง</option>
            </select>
            {delivery && (
              <textarea
                placeholder="ที่อยู่จัดส่ง"
                className={`${field} w-full`}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            )}

            <Row label="ยอดรวม" value={total} />
            <button className={main} disabled={!valid} onClick={() => setStep(2)}>
              ดูสรุปยอด
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-2xl bg-white p-4">
              {items.map((p) => (
                <Row key={p.id} label={`${p.name} × ${p.n}`} value={p.n * p.price} />
              ))}
              <p className="break-words py-1">
                {delivery ? `จัดส่ง: ${address}` : "รับที่จุดจำหน่าย"}
              </p>
              <hr className="my-2" />
              <Row label="ยอดรวม" value={total} />
              <Row label="ส่วนลด" value={discount} />
              <Row label="ยอดสุทธิ" value={net} />
              <Row label="มัดจำ 50%" value={deposit} />
              <Row label="ยอดคงเหลือ" value={net - deposit} />
            </div>
            <button
              className={main}
              onClick={() => {
                setOrderId("STVC-" + Date.now().toString().slice(-6));
                setStep(3);
              }}
            >
              ยืนยันคำสั่งซื้อ
            </button>
            <button className="w-full py-3" onClick={() => setStep(1)}>กลับไปแก้ไข</button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="rounded-2xl bg-white p-6 text-center">
              <p className="text-5xl">✅</p>
              <p>รหัสคำสั่งซื้อ</p>
              <p className="text-2xl font-bold">{orderId}</p>
              <p>สถานะ: รอชำระมัดจำ {deposit.toLocaleString("th-TH")} บาท</p>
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