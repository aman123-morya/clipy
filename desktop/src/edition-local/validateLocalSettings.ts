import type { LocalModelId, ModelPreset, TranscriptionKind } from "./settings-api";

export interface ModelValidationInput {
  preset: ModelPreset;
  model: string;
  baseUrl: string;
  hasStoredKey: boolean;
  keyDraft: string;
  replacingKey: boolean;
  keyRequirement: "required" | "optional" | "none";
  supportsUrl: boolean;
}

export interface ModelValidationErrors {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
}

export interface TranscriptionValidationInput {
  kind: TranscriptionKind;
  localModel: LocalModelId | null;
  hasStoredKey: boolean;
  keyDraft: string;
  replacingKey: boolean;
  isKeyedProvider: boolean;
}

export interface TranscriptionValidationErrors {
  apiKey?: string;
  localModel?: string;
}

export interface ValidationResult<E> {
  valid: boolean;
  errors: E;
  firstError: string | null;
}

function isHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function hasEffectiveKey(hasStoredKey: boolean, keyDraft: string, replacingKey: boolean): boolean {
  return (hasStoredKey && !replacingKey) || keyDraft.trim().length > 0;
}

export function validateModelSettings(
  input: ModelValidationInput,
): ValidationResult<ModelValidationErrors> {
  if (input.preset === "none") {
    return { valid: true, errors: {}, firstError: null };
  }

  const errors: ModelValidationErrors = {};
  const trimmedModel = input.model.trim();
  const trimmedUrl = input.baseUrl.trim();

  if (input.keyRequirement === "required" && !hasEffectiveKey(input.hasStoredKey, input.keyDraft, input.replacingKey)) {
    errors.apiKey = "Enter an API key for this provider.";
  }

  if ((input.preset === "custom" || input.preset === "ollama" || input.preset === "lmstudio") && !trimmedModel) {
    errors.model = "Enter a model name for this provider.";
  }

  if (input.supportsUrl) {
    if (input.preset === "custom" && !trimmedUrl) {
      errors.baseUrl = "Enter a base URL for the custom provider.";
    } else if (trimmedUrl && !isHttpUrl(trimmedUrl)) {
      errors.baseUrl = "Base URL must start with http:// or https://.";
    }
  }

  const firstError = errors.apiKey ?? errors.model ?? errors.baseUrl ?? null;
  return {
    valid: firstError === null,
    errors,
    firstError,
  };
}

export function validateTranscriptionSettings(
  input: TranscriptionValidationInput,
): ValidationResult<TranscriptionValidationErrors> {
  const errors: TranscriptionValidationErrors = {};

  if (input.kind === "local" && !input.localModel) {
    errors.localModel = "Select a local speech model.";
  }

  if (input.isKeyedProvider && !hasEffectiveKey(input.hasStoredKey, input.keyDraft, input.replacingKey)) {
    errors.apiKey = "Enter an API key for this transcription provider.";
  }

  const firstError = errors.apiKey ?? errors.localModel ?? null;
  return {
    valid: firstError === null,
    errors,
    firstError,
  };
}
