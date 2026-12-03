import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

function loadTypeScriptModule(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const loadedModule = { exports: {} };
  const execute = vm.runInThisContext(`(function(exports, require, module) {${code}\n})`);
  execute(loadedModule.exports, createRequire(import.meta.url), loadedModule);
  return loadedModule.exports;
}

test("product description follows the selected upcoming tenant schedule", () => {
  const { resolveProductCaption, selectProductSchedule } = loadTypeScriptModule(
    "../src/lib/operational-schedule.ts",
  );
  const schedules = [
    { id: "current-booking", status: "Active", productCaption: "Deskripsi penyewa saat ini" },
    { id: "upcoming-booking", status: "Upcoming", productCaption: "Deskripsi penyewa mendatang" },
  ];
  const localCaptions = {
    "current-booking": "Caption lokal penyewa saat ini",
    "upcoming-booking": "Caption lokal penyewa mendatang",
  };
  const selected = selectProductSchedule(schedules, "upcoming-booking");

  assert.equal(selected, schedules[1]);
  assert.equal(
    resolveProductCaption(selected, (scheduleId) => localCaptions[scheduleId] ?? "", "Default"),
    "Deskripsi penyewa mendatang",
  );
  assert.equal(
    resolveProductCaption({ ...selected, productCaption: "" }, (scheduleId) => localCaptions[scheduleId] ?? "", "Default"),
    "Caption lokal penyewa mendatang",
  );
});

test("cancelled bookings are never eligible for a review", () => {
  const { isBookingReviewable } = loadTypeScriptModule("../src/lib/booking-review.ts");
  const today = "2026-12-03";

  assert.equal(
    isBookingReviewable({ status: "dibatalkan", statusVerifikasi: "disetujui", tanggalSelesai: "2026-11-01" }, today),
    false,
  );
  assert.equal(
    isBookingReviewable({ status: "selesai", statusVerifikasi: "disetujui", tanggalSelesai: "2026-12-10" }, today),
    true,
  );
  assert.equal(
    isBookingReviewable({ status: "aktif", statusVerifikasi: "disetujui", tanggalSelesai: "2026-12-02" }, today),
    true,
  );
  assert.equal(
    isBookingReviewable({ status: "aktif", statusVerifikasi: "menunggu", tanggalSelesai: "2026-11-01" }, today),
    false,
  );
});

test("Supabase review insert and update policies reject cancelled bookings", () => {
  const migration = readFileSync(
    new URL("../supabase/migrations/20261203000100_reviews_reject_cancelled_bookings.sql", import.meta.url),
    "utf8",
  );

  assert.match(migration, /ON public\.reviews FOR INSERT[\s\S]*?b\.status <> 'dibatalkan'/);
  assert.match(migration, /ON public\.reviews FOR UPDATE[\s\S]*?b\.status <> 'dibatalkan'/);
  assert.match(migration, /WITH CHECK[\s\S]*?b\.status <> 'dibatalkan'/);
});