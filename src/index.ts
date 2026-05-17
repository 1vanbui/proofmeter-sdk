/**
 * @proofmeter/sdk — Signed usage receipts for AI systems.
 *
 * ProofMeter signs what an AI system used, then lets authorized parties
 * apply the correct cost view. Usage is proven. Cost is derived.
 *
 * Patent Pending.
 *
 * @example
 * ```ts
 * import { ProofMeter } from '@proofmeter/sdk';
 *
 * const meter = new ProofMeter({
 *   apiKey: process.env.VS_API_KEY!,
 *   namespaceId: process.env.VS_NAMESPACE!,
 * });
 *
 * const receipt = await meter.spend({
 *   provider: 'openai',
 *   model: 'gpt-4o',
 *   inputTokens: 1200,
 *   outputTokens: 300,
 * });
 *
 * const result = await meter.verify({ receiptId: receipt.receipt_id });
 * console.log(result.valid); // true
 * ```
 */

export { ProofMeter } from "./client";

export type {
  ProofMeterOptions,
  SpendOptions,
  VerifyOptions,
  VerifyResult,
  SpendReceipt,
  Settlement,
  ProvenUsage,
  UsageUnit,
  CostEstimate,
  PricingSnapshot,
} from "./types";
