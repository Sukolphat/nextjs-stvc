"use client";

import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import SummaryCard, { calculate } from "@/components/SummaryCard";
import { PRODUCTS } from "@/components/products";

export default function Home() {
  const [step, setStep] = useState<"order" | "summary" | "done">("order");
  const [qty, setQty] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");

  const lines = PRODUCTS.map((p) => ({ name: p.name, price: p.price, qty: Number(qty[p.id] || 0) }))
    .filter((l) => l.qty > 0);
  const invalid = Object.values(qty).some(
    (v) => v !== "" && (Number(v) <= 0 || !Number.isInteger(Number(v)))
  );
  const t = calculate(lines);
  const needAddress = method === "delivery" && address.trim() === "";
  const canNext = lines.length > 0 && !invalid && !needAddress;
  const primary = "min-h-12 w-full rounded-full bg-cherry px-4 font-medium text-white disabled:opacity-40";

  const go = (s: typeof step) => { setStep(s); window.scrollTo(0, 0); };
  const confirm = () => { setCode(`STVC-${Date.now().toString().slice(-6)}`); go("done"); };
  const reset = () => { setQty({}); setMethod("pickup"); setAddress(""); go("order"); };

  return (
    <main className="mx-auto min-h-dvh max-w-[430px] px-4 pb-8">
      <header className="-mx-4 mb-4 rounded-b-3xl bg-cherry px-5 py-6 text-white">
        <h1 className="text-2xl font-medium">STVC New Year Treats</h1>
        <p className="text-butter">
          {step === "order" ? "จองเบเกอรี่ปีใหม่" : step === "summary" ? "สรุปยอดและชำระเงิน" : "ยืนยันคำสั่งซื้อ"}
        </p>
      </header>

      {step === "order" && (
        <section className="space-y-3">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} name={p.name} price={p.price} icon={p.icon}
              value={qty[p.id] ?? ""} onChange={(v) => setQty((q) => ({ ...q, [p.id]: v }))} />
          ))}
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="mb-2 font-medium">วิธีรับสินค้า</legend>
            {([["pickup", "รับที่จุดจำหน่าย"], ["delivery", "จัดส่ง"]] as const).map(([v, label]) => (
              <button key={v} type="button" aria-pressed={method === v} onClick={() => setMethod(v)}
                className={`min-h-12 rounded-xl border-2 px-2 text-sm ${method === v ? "border-cherry bg-cherry/10 font-medium" : "border-transparent bg-white"}`}>
                {label}
              </button>
            ))}
          </fieldset>
          {method === "delivery" && (
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3}
              placeholder="ที่อยู่จัดส่ง" aria-label="ที่อยู่จัดส่ง" className="w-full rounded-xl bg-white p-3" />
          )}
          <p className="flex justify-between text-lg font-medium">
            <span>ยอดรวม</span><span>{invalid ? "-" : t.total.toLocaleString()} บาท</span>
          </p>
          {!canNext && (
            <p className="text-sm">
              {invalid ? "แก้จำนวนที่ไม่ถูกต้องก่อน" : lines.length === 0 ? "เลือกสินค้าอย่างน้อย 1 ชิ้น" : "กรอกที่อยู่จัดส่ง"}
            </p>
          )}
          <button className={primary} disabled={!canNext} onClick={() => go("summary")}>ดูสรุปยอด</button>
        </section>
      )}

      {step === "summary" && (
        <section className="space-y-3">
          <SummaryCard lines={lines} />
          <p className="break-words">
            {method === "pickup" ? "รับที่จุดจำหน่าย" : `จัดส่งที่: ${address}`}
          </p>
          <button className={primary} onClick={confirm}>ยืนยันคำสั่งซื้อ</button>
          <button className="min-h-12 w-full rounded-full border border-cherry text-cherry" onClick={() => go("order")}>
            แก้ไขรายการ
          </button>
        </section>
      )}

      {step === "done" && (
        <section className="space-y-3 text-center">
          <div className="rounded-2xl bg-white p-6">
            <p className="text-5xl" aria-hidden>🎁</p>
            <p className="mt-3">รหัสคำสั่งซื้อ</p>
            <p className="text-3xl font-medium text-cherry">{code}</p>
            <p className="mt-3 inline-block rounded-full bg-butter px-4 py-1">สถานะ: รอชำระมัดจำ</p>
            <p className="mt-3">มัดจำ {t.deposit.toLocaleString()} บาท · คงเหลือ {t.balance.toLocaleString()} บาท</p>
          </div>
          <button className={primary} onClick={reset}>สั่งรายการใหม่</button>
        </section>
      )}
    </main>
  );
}