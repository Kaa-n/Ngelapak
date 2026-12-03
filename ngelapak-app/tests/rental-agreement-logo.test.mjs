import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { PDFDocument, PDFName } from "pdf-lib";
import vm from "node:vm";
import ts from "typescript";

test("SPPLA PDF embeds the official Udayana logo on its first page", async () => {
  const logoUrl = "https://ngelapak.test/udayana-logo.png";
  const logoBytes = readFileSync(new URL("../public/udayana-logo.png", import.meta.url));
  const source = readFileSync(new URL("../src/lib/pdf/rentalAgreement.ts", import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const cjsModule = { exports: {} };
  const fetch = async (input) => {
    assert.equal(String(input), logoUrl);
    return new Response(logoBytes, { headers: { "Content-Type": "image/png" } });
  };
  const execute = vm.runInThisContext(`(function(exports, require, module, fetch) {${code}\n})`);
  execute(cjsModule.exports, createRequire(import.meta.url), cjsModule, fetch);

  const pdfBytes = await cjsModule.exports.rentalAgreementPdf({
    id: "SPPLA-TEST",
    tenant: "Penyewa Uji",
    spot: "Lapak Uji",
    start: "2026-01-01",
    end: "2026-01-02",
    amount: 100000,
    paidAt: "2026-01-01T00:00:00.000Z",
    logoUrl,
  });
  const pdf = await PDFDocument.load(pdfBytes);
  const resources = pdf.getPages()[0].node.Resources();
  const xObjects = resources?.lookup(PDFName.of("XObject"));

  assert.ok(xObjects);
  assert.ok(xObjects.keys().length >= 2, "expected both QR code and official logo images");
});