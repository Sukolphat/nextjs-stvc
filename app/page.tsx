"use client";
import { useState } from "react";
import ProductCard, { Product, qtyError } from "@/components/ProductCard";
import SummaryCard, { calculate } from "@/components/SummaryCard";

const products: Product[] = [
  { id: "cake", name: "เค้กเนยสด", price: 250, icon: "🍰" },
  { id: "cookie", name: "คุกกี้เนย", price: 120, icon: "🍪" },
  { id: "brownie", name: "บราวนี่", price: 150, icon: "🍫" },
];
const button = "w-full min-h-12 rounded-full font-bold disabled:opacity-40";
const primary = `${button} bg-rose-800 text-white`;

export default function Home() {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [address, setAddress] = useState("");
  const [orderId, setOrderId] = useState("");

  const items = products
    .map((p) => ({ ...p, n: Number(qty[p.id] || 0) }))
    .filter((p) => p.n > 0 && Number.isInteger(p.n));
  const total = items.reduce((sum, p) => sum + p.n * p.price, 0);
  const hasError = products.some((p) => qtyError(qty[p.id] ?? ""));
  const valid = total > 0 && !hasError && (method === "pickup" || address.trim() !== "");
  const methodText = method === "pickup" ? "รับที่จุดจำหน่าย" : "จัดส่ง";

  function go(n: number) { setStep(n); window.scrollTo(0, 0); }
  function confirm() {
    setOrderId("STVC-" + Date.now().toString().slice(-6));
    go(3);
  }
  function reset() { setQty({}); setAddress(""); setMethod("pickup"); go(1); }

  return (
    <main className="mx-auto max-w-[390px] space-y-4 p-4">
      <header className="rounded-3xl bg-rose-800 p-5 text-white">
        <h1 className="text-2xl font-bold">STVC New Year Treats</h1>
        <p>{["สั่งจองเบเกอรี่ปีใหม่", "สรุปยอดและชำระเงิน", "ยืนยันคำสั่งซื้อ"][step - 1]}</p>
      </header>

      {step === 1 && (<>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} value={qty[p.id] ?? ""}
            onChange={(v) => setQty({ ...qty, [p.id]: v })} />
        ))}
        <div className="grid grid-cols-2 gap-2">
          {(["pickup", "delivery"] as const).map((m) => (
            <button key={m} onClick={() => setMethod(m)} aria-pressed={method === m}
              className={`${button} border-2 border-rose-800 ${method === m ? "bg-rose-200" : "bg-white"}`}>
              {m === "pickup" ? "รับที่จุดจำหน่าย" : "จัดส่ง"}
            </button>
          ))}
        </div>
        {method === "delivery" && (
          <textarea className="w-full" placeholder="ที่อยู่จัดส่ง" value={address}
            onChange={(e) => setAddress(e.target.value)} />
        )}
        <p className="text-right text-lg font-bold">ยอดรวม {total.toLocaleString("th-TH")} บาท</p>
        <button className={primary} disabled={!valid} onClick={() => go(2)}>ดูสรุปยอด</button>
      </>)}

      {step === 2 && (<>
        <ul className="rounded-2xl bg-white p-4">
          {items.map((p) => (<li key={p.id}>{p.name} × {p.n} = {p.n * p.price} บาท</li>))}
          <li>วิธีรับสินค้า: {methodText}</li>
          {method === "delivery" && <li className="break-words">ที่อยู่: {address}</li>}
        </ul>
        <SummaryCard total={total} />
        <button className={primary} onClick={confirm}>ยืนยันคำสั่งซื้อ</button>
        <button className={button} onClick={() => go(1)}>กลับไปแก้ไข</button>
      </>)}

      {step === 3 && (<>
        <div className="rounded-2xl bg-white p-6 text-center">
          <p className="text-5xl">🎁</p>
          <p>รหัสคำสั่งซื้อ</p>
          <p className="text-2xl font-bold">{orderId}</p>
          <p className="mt-2">สถานะ: รอชำระมัดจำ {calculate(total).deposit} บาท</p>
          <p>{methodText}</p>
        </div>
        <button className={primary} onClick={reset}>สั่งรายการใหม่</button>
      </>)}
    </main>
  );
}