"use client";
import { useState } from "react";
import ProductCard from "../components/ProductCard";
import SummaryCard from "../components/SummaryCard";

const PRODUCTS = [
  { id: "cake", name: "เค้กเนยสด", price: 250, unit: "ปอนด์" },
  { id: "cookie", name: "คุกกี้เนย", price: 150, unit: "กล่อง" },
  { id: "brownie", name: "บราวนี่", price: 120, unit: "กล่อง" },
];

export default function Home() {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [method, setMethod] = useState("pickup");
  const [info, setInfo] = useState({ name: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");

  const invalid = Object.values(qty).some((v) => v !== "" && !(Number.isInteger(Number(v)) && Number(v) > 0));
  const lines = PRODUCTS.map((p) => ({ ...p, qty: Number(qty[p.id]) })).filter((l) => Number.isInteger(l.qty) && l.qty > 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const discount = subtotal >= 500 ? subtotal * 0.1 : 0;
  const shipping = method === "delivery" ? 50 : 0;
  const net = subtotal - discount + shipping;
  const deposit = Math.ceil(net / 2);

  function go(n: number) { setError(""); setStep(n); window.scrollTo(0, 0); }
  function next() {
    if (invalid) return setError("แก้จำนวนสินค้าที่ไม่ถูกต้องก่อน");
    if (!lines.length) return setError("เลือกสินค้าอย่างน้อย 1 ชิ้น");
    if (!info.name.trim() || !/^0\d{8,9}$/.test(info.phone)) return setError("กรอกชื่อ และเบอร์โทร 9–10 หลัก");
    if (method === "delivery" && !info.address.trim()) return setError("กรอกที่อยู่จัดส่ง");
    go(2);
  }
  const input = (key: "name" | "phone" | "address", label: string) => (
    <input className="field" aria-label={label} placeholder={label} value={info[key]} onChange={(e) => setInfo({ ...info, [key]: e.target.value })} />
  );

  return (
    <main className="mx-auto min-h-dvh max-w-[390px] space-y-3 p-4 pb-8">
      <header className="rounded-2xl bg-rose-900 p-5 text-amber-100">
        <h1 className="text-2xl font-bold">STVC New Year Treats</h1>
        <p>ขั้นที่ {step}/3 {["สั่งจองขนมปีใหม่", "สรุปยอดและชำระ", "ยืนยันคำสั่งซื้อ"][step - 1]}</p>
      </header>

      {step === 1 && <>
        {PRODUCTS.map((p) => <ProductCard key={p.id} product={p} value={qty[p.id] ?? ""} onChange={(v) => setQty({ ...qty, [p.id]: v })} />)}
        <div className="grid grid-cols-2 gap-2">
          {[["pickup", "รับที่จุดจำหน่าย"], ["delivery", "จัดส่ง (+50 ฿)"]].map(([v, t]) => (
            <button key={v} aria-pressed={method === v} onClick={() => setMethod(v)}
              className={`min-h-12 rounded-xl border-2 border-rose-800 ${method === v ? "bg-rose-800 text-white" : "bg-white"}`}>{t}</button>
          ))}
        </div>
        {input("name", "ชื่อผู้สั่ง")}
        {input("phone", "เบอร์โทร")}
        {method === "delivery" && input("address", "ที่อยู่จัดส่ง")}
        <p className="font-bold">ยอดรวม {subtotal.toLocaleString()} ฿</p>
        <p className="text-sm">{subtotal >= 500 ? "ได้ส่วนลด 10% แล้ว" : `ซื้ออีก ${500 - subtotal} ฿ รับส่วนลด 10%`}</p>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className="btn" onClick={next}>ดูสรุปยอด</button>
      </>}

      {step === 2 && <>
        <SummaryCard {...{ lines, subtotal, discount, shipping, net, deposit }} />
        <button className="btn" onClick={() => { setOrderId("NY-" + Date.now().toString().slice(-6)); go(3); }}>ยืนยันคำสั่งซื้อ</button>
        <button className="min-h-12 w-full underline" onClick={() => go(1)}>กลับไปแก้ไข</button>
      </>}

      {step === 3 && <>
        <div className="space-y-2 rounded-2xl bg-white p-6 text-center break-words">
          <p>รหัสคำสั่งซื้อ</p>
          <p className="text-3xl font-bold">{orderId}</p>
          <p className="font-bold text-amber-700">สถานะ: รอชำระมัดจำ {deposit.toLocaleString()} ฿</p>
          <p>{info.name} {info.phone}</p>
          <p>{method === "delivery" ? `จัดส่งที่ ${info.address}` : "รับที่จุดจำหน่าย"}</p>
        </div>
        <button className="btn" onClick={() => { setQty({}); go(1); }}>สั่งรายการใหม่</button>
      </>}
    </main>
  );
}