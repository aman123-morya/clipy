import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateModelSettings,
  validateTranscriptionSettings,
} from "../src/edition-local/validateLocalSettings.ts";

describe("validateModelSettings", () => {
  it("accepts preset 'none' without any fields", () => {
    const res = validateModelSettings({
      preset: "none",
      model: "",
      baseUrl: "",
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      keyRequirement: "none",
      supportsUrl: false,
    });
    assert.equal(res.valid, true);
    assert.equal(res.firstError, null);
  });

  it("requires an API key for keyed cloud providers when none is stored", () => {
    const res = validateModelSettings({
      preset: "openai",
      model: "",
      baseUrl: "",
      hasStoredKey: false,
      keyDraft: "   ",
      replacingKey: false,
      keyRequirement: "required",
      supportsUrl: false,
    });
    assert.equal(res.valid, false);
    assert.equal(res.errors.apiKey, "Enter an API key for this provider.");
  });

  it("allows keeping an existing stored key when not replacing", () => {
    const res = validateModelSettings({
      preset: "openai",
      model: "gpt-4.1-mini",
      baseUrl: "",
      hasStoredKey: true,
      keyDraft: "",
      replacingKey: false,
      keyRequirement: "required",
      supportsUrl: false,
    });
    assert.equal(res.valid, true);
  });

  it("rejects clearing a required key without providing a replacement", () => {
    const res = validateModelSettings({
      preset: "gemini",
      model: "",
      baseUrl: "",
      hasStoredKey: true,
      keyDraft: "",
      replacingKey: true,
      keyRequirement: "required",
      supportsUrl: false,
    });
    assert.equal(res.valid, false);
    assert.ok(res.errors.apiKey);
  });

  it("requires model for ollama and lmstudio, and validates optional baseUrl", () => {
    const missingModel = validateModelSettings({
      preset: "ollama",
      model: "",
      baseUrl: "",
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      keyRequirement: "none",
      supportsUrl: true,
    });
    assert.equal(missingModel.valid, false);
    assert.ok(missingModel.errors.model);

    const badUrl = validateModelSettings({
      preset: "ollama",
      model: "llama3.2",
      baseUrl: "ftp://localhost:11434",
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      keyRequirement: "none",
      supportsUrl: true,
    });
    assert.equal(badUrl.valid, false);
    assert.ok(badUrl.errors.baseUrl);

    const validOllama = validateModelSettings({
      preset: "ollama",
      model: "llama3.2",
      baseUrl: "http://127.0.0.1:11434/v1",
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      keyRequirement: "none",
      supportsUrl: true,
    });
    assert.equal(validOllama.valid, true);
  });

  it("requires both model and valid http/https baseUrl for custom preset", () => {
    const res = validateModelSettings({
      preset: "custom",
      model: "",
      baseUrl: "",
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      keyRequirement: "optional",
      supportsUrl: true,
    });
    assert.equal(res.valid, false);
    assert.ok(res.errors.model);
    assert.ok(res.errors.baseUrl);
  });
});

describe("validateTranscriptionSettings", () => {
  it("accepts local transcription with a selected model", () => {
    const res = validateTranscriptionSettings({
      kind: "local",
      localModel: "english-fast",
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      isKeyedProvider: false,
    });
    assert.equal(res.valid, true);
  });

  it("requires an API key for cloud transcription providers", () => {
    const missing = validateTranscriptionSettings({
      kind: "deepgram",
      localModel: null,
      hasStoredKey: false,
      keyDraft: "",
      replacingKey: false,
      isKeyedProvider: true,
    });
    assert.equal(missing.valid, false);
    assert.ok(missing.errors.apiKey);

    const withNewKey = validateTranscriptionSettings({
      kind: "deepgram",
      localModel: null,
      hasStoredKey: false,
      keyDraft: "dg-secret-key",
      replacingKey: false,
      isKeyedProvider: true,
    });
    assert.equal(withNewKey.valid, true);
  });
});
