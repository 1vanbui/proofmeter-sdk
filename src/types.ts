/**
 * ProofMeter SDK Types
 *
 * Receipts attest to PROVABLE FACTS (tokens, provider, model, timestamps).
 * Cost is ALWAYS a derived estimate unless invoice-reconciled.
 *
 * Patent Pending.
 */

/** Measured usage unit — supports tokens, API calls, images, compute, etc. */
export interface UsageUnit {
  unit_type: string; // input_tokens, output_tokens, api_calls, images, compute_seconds
  quantity: number;
  verified: boolean;
}

/** Provable usage facts — the core of what gets signed. */
export interface ProvenUsage {
  provider: string;
  model: string;
  endpoint_class: string; // chat, embedding, rerank, image, tool
  units: UsageUnit[];
  latency_ms: number;
  occurred_at: string; // ISO 8601
}

/** Declares which pricing was used to compute cost estimates. */
export interface PricingSnapshot {
  basis: "public_estimate" | "customer_price_book" | "usage_only" | "invoice_reconciled";
  price_book_id: string;
  price_book_hash?: string;
  currency: string;
}

/** Derived cost — computed from usage + pricing snapshot. */
export interface CostEstimate {
  estimated_cost_usd: number | null;
  cost_confidence: "estimated" | "customer_supplied" | "invoice_reconciled" | "usage_only";
  pricing_snapshot?: PricingSnapshot;
}

/** Signed, hash-chained receipt for a single usage event. */
export interface SpendReceipt {
  receipt_id: string;
  namespace_id: string;
  actor_id: string;
  schema_version: string;

  // Provable usage (signed, verifiable)
  proven_usage: ProvenUsage;

  // Cost estimate (derived, not a fact)
  cost_estimate?: CostEstimate;

  // Context
  task_id?: string;
  capability_id?: string;
  metadata?: Record<string, unknown>;

  // Replay protection
  idempotency_key?: string;

  // Chain integrity
  signing_key_id?: string;
  sequence_number?: number;
  event_hash?: string;
  previous_hash?: string;
  signature?: string;
  status: string;

  // Verification scope
  verification_scope?: {
    usage_verified: boolean;
    price_book_verified: boolean;
    cost_estimated: boolean;
    invoice_reconciled: boolean;
    provider_attested: boolean;
  };
}

/** Settlement batch for a completed run. */
export interface Settlement {
  settlement_id: string;
  namespace_id: string;
  total_usage: UsageUnit[];
  receipt_count: number;
  cost_estimate?: CostEstimate;
  merkle_root?: string;
  signature?: string;
  status: string;
  task_id?: string;
  capability_id?: string;
}

/** Options for creating a ProofMeter client. */
export interface ProofMeterOptions {
  apiKey: string;
  namespaceId: string;
  baseUrl?: string;
}

/** Options for recording a spend event. */
export interface SpendOptions {
  provider: string;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  units?: UsageUnit[];
  endpointClass?: string;
  taskId?: string;
  capabilityId?: string;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
}

/** Options for verifying a receipt. */
export interface VerifyOptions {
  receiptId: string;
}

/** Verification result. */
export interface VerifyResult {
  valid: boolean;
  checks: {
    signature_valid: boolean;
    hash_valid: boolean;
    chain_valid: boolean;
    budget_valid: boolean;
  };
  receipt?: SpendReceipt;
}
