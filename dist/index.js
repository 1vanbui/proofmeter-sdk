"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ProofMeter: () => ProofMeter
});
module.exports = __toCommonJS(index_exports);

// src/client.ts
var ProofMeter = class {
  constructor(options) {
    this.apiKey = options.apiKey;
    this.namespaceId = options.namespaceId;
    this.baseUrl = options.baseUrl ?? "https://api.verifiedstate.com/v1";
  }
  /**
   * Record a usage event and get a signed, hash-chained receipt.
   *
   * The receipt PROVES: provider, model, token counts, timestamp.
   * Cost is ESTIMATED separately if a pricing snapshot is attached.
   */
  async spend(options) {
    const units = options.units ?? [];
    if (options.inputTokens !== void 0 && !units.some((u) => u.unit_type === "input_tokens")) {
      units.push({ unit_type: "input_tokens", quantity: options.inputTokens, verified: true });
    }
    if (options.outputTokens !== void 0 && !units.some((u) => u.unit_type === "output_tokens")) {
      units.push({ unit_type: "output_tokens", quantity: options.outputTokens, verified: true });
    }
    const totalTokens = units.filter((u) => u.unit_type === "input_tokens" || u.unit_type === "output_tokens").reduce((sum, u) => sum + u.quantity, 0);
    const payload = {
      namespace_id: this.namespaceId,
      actor_id: "proofmeter-sdk-ts",
      provider_id: options.provider,
      usage_unit: "tokens",
      usage_quantity: totalTokens,
      cost_cents: 0,
      // SDK doesn't estimate cost — that's the customer's pricing layer
      occurred_at: (/* @__PURE__ */ new Date()).toISOString(),
      endpoint_class: options.endpointClass ?? "chat",
      metadata: {
        ...options.metadata,
        model: options.model,
        input_tokens: options.inputTokens ?? 0,
        output_tokens: options.outputTokens ?? 0,
        sdk: "@proofmeter/sdk",
        sdk_version: "0.1.0"
      }
    };
    if (options.taskId) payload.task_id = options.taskId;
    if (options.capabilityId) payload.capability_id = options.capabilityId;
    const data = await this.post("/meter/spend", payload);
    return {
      receipt_id: data.receipt_id ?? data.id ?? "",
      namespace_id: this.namespaceId,
      actor_id: "proofmeter-sdk-ts",
      schema_version: "proofmeter.receipt.v1.1",
      proven_usage: {
        provider: options.provider,
        model: options.model,
        endpoint_class: options.endpointClass ?? "chat",
        units,
        latency_ms: 0,
        occurred_at: payload.occurred_at
      },
      cost_estimate: {
        estimated_cost_usd: null,
        cost_confidence: "usage_only"
      },
      task_id: options.taskId,
      capability_id: options.capabilityId,
      metadata: payload.metadata,
      event_hash: data.event_hash,
      previous_hash: data.previous_hash,
      signature: data.signature,
      signing_key_id: data.signing_key_id,
      sequence_number: data.sequence_number,
      status: data.status ?? "verified",
      verification_scope: {
        usage_verified: true,
        price_book_verified: false,
        cost_estimated: false,
        invoice_reconciled: false,
        provider_attested: false
      }
    };
  }
  /**
   * Verify a receipt's signature, hash, and chain integrity.
   */
  async verify(options) {
    const data = await this.post("/meter/verify", {
      receipt_id: options.receiptId
    });
    return {
      valid: data.valid ?? false,
      checks: {
        signature_valid: data.signature_valid ?? data.checks?.signature_valid ?? false,
        hash_valid: data.hash_valid ?? data.checks?.hash_valid ?? false,
        chain_valid: data.chain_valid ?? data.checks?.chain_valid ?? false,
        budget_valid: data.budget_valid ?? data.checks?.budget_valid ?? true
      },
      receipt: data.receipt
    };
  }
  /**
   * List receipts for a namespace, optionally filtered.
   */
  async receipts(filters) {
    const payload = {
      namespace_id: this.namespaceId,
      limit: filters?.limit ?? 50
    };
    if (filters?.taskId) payload.task_id = filters.taskId;
    if (filters?.capabilityId) payload.capability_id = filters.capabilityId;
    const data = await this.post("/meter/receipts", payload);
    if (Array.isArray(data)) return data;
    return data.receipts ?? data.results ?? [];
  }
  // ─── HTTP ──────────────────────────────────────────────
  async post(path, payload) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "@proofmeter/sdk/0.1.0"
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`ProofMeter API error ${res.status}: ${text}`);
    }
    return res.json();
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ProofMeter
});
