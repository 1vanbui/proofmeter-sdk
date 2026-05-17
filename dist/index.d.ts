/**
 * ProofMeter SDK Types
 *
 * Receipts attest to PROVABLE FACTS (tokens, provider, model, timestamps).
 * Cost is ALWAYS a derived estimate unless invoice-reconciled.
 *
 * Patent Pending.
 */
/** Measured usage unit — supports tokens, API calls, images, compute, etc. */
interface UsageUnit {
    unit_type: string;
    quantity: number;
    verified: boolean;
}
/** Provable usage facts — the core of what gets signed. */
interface ProvenUsage {
    provider: string;
    model: string;
    endpoint_class: string;
    units: UsageUnit[];
    latency_ms: number;
    occurred_at: string;
}
/** Declares which pricing was used to compute cost estimates. */
interface PricingSnapshot {
    basis: "public_estimate" | "customer_price_book" | "usage_only" | "invoice_reconciled";
    price_book_id: string;
    price_book_hash?: string;
    currency: string;
}
/** Derived cost — computed from usage + pricing snapshot. */
interface CostEstimate {
    estimated_cost_usd: number | null;
    cost_confidence: "estimated" | "customer_supplied" | "invoice_reconciled" | "usage_only";
    pricing_snapshot?: PricingSnapshot;
}
/** Signed, hash-chained receipt for a single usage event. */
interface SpendReceipt {
    receipt_id: string;
    namespace_id: string;
    actor_id: string;
    schema_version: string;
    proven_usage: ProvenUsage;
    cost_estimate?: CostEstimate;
    task_id?: string;
    capability_id?: string;
    metadata?: Record<string, unknown>;
    idempotency_key?: string;
    signing_key_id?: string;
    sequence_number?: number;
    event_hash?: string;
    previous_hash?: string;
    signature?: string;
    status: string;
    verification_scope?: {
        usage_verified: boolean;
        price_book_verified: boolean;
        cost_estimated: boolean;
        invoice_reconciled: boolean;
        provider_attested: boolean;
    };
}
/** Settlement batch for a completed run. */
interface Settlement {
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
interface ProofMeterOptions {
    apiKey: string;
    namespaceId: string;
    baseUrl?: string;
}
/** Options for recording a spend event. */
interface SpendOptions {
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
interface VerifyOptions {
    receiptId: string;
}
/** Verification result. */
interface VerifyResult {
    valid: boolean;
    checks: {
        signature_valid: boolean;
        hash_valid: boolean;
        chain_valid: boolean;
        budget_valid: boolean;
    };
    receipt?: SpendReceipt;
}

/**
 * ProofMeter SDK Client
 *
 * Minimal reference implementation for recording and verifying
 * AI usage receipts. Talks to the VerifiedState meter API.
 *
 * Usage:
 *   import { ProofMeter } from '@proofmeter/sdk';
 *
 *   const meter = new ProofMeter({
 *     apiKey: process.env.VS_API_KEY!,
 *     namespaceId: process.env.VS_NAMESPACE!,
 *   });
 *
 *   const receipt = await meter.spend({
 *     provider: 'openai',
 *     model: 'gpt-4o',
 *     inputTokens: 1200,
 *     outputTokens: 300,
 *   });
 *
 *   const result = await meter.verify({ receiptId: receipt.receipt_id });
 *
 * Patent Pending.
 */

declare class ProofMeter {
    private apiKey;
    private namespaceId;
    private baseUrl;
    constructor(options: ProofMeterOptions);
    /**
     * Record a usage event and get a signed, hash-chained receipt.
     *
     * The receipt PROVES: provider, model, token counts, timestamp.
     * Cost is ESTIMATED separately if a pricing snapshot is attached.
     */
    spend(options: SpendOptions): Promise<SpendReceipt>;
    /**
     * Verify a receipt's signature, hash, and chain integrity.
     */
    verify(options: VerifyOptions): Promise<VerifyResult>;
    /**
     * List receipts for a namespace, optionally filtered.
     */
    receipts(filters?: {
        taskId?: string;
        capabilityId?: string;
        limit?: number;
    }): Promise<SpendReceipt[]>;
    private post;
}

export { type CostEstimate, type PricingSnapshot, ProofMeter, type ProofMeterOptions, type ProvenUsage, type Settlement, type SpendOptions, type SpendReceipt, type UsageUnit, type VerifyOptions, type VerifyResult };
