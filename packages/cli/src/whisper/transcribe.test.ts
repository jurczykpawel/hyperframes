import { describe, expect, test } from "vitest";
import { dtwPresetForModel, initialModelForLanguage } from "./transcribe.js";

describe("dtwPresetForModel", () => {
  // The large family is the regression: model files are hyphenated but
  // whisper.cpp's --dtw preset is dotted, so `--dtw large-v3` used to abort
  // with "unknown DTW preset 'large-v3'".
  test.each([
    ["large-v3", "large.v3"],
    ["large-v2", "large.v2"],
    ["large-v1", "large.v1"],
    ["large-v3-turbo", "large.v3.turbo"],
  ])("maps hyphenated large model %s to dotted preset %s", (model, preset) => {
    expect(dtwPresetForModel(model)).toBe(preset);
  });

  // tiny/base/small/medium (+.en) already match their preset — must be unchanged.
  test.each(["tiny", "base.en", "small.en", "medium.en", "small"])(
    "leaves preset-identical model %s unchanged",
    (model) => {
      expect(dtwPresetForModel(model)).toBe(model);
    },
  );
});

describe("initialModelForLanguage", () => {
  test("uses the multilingual model before downloading for explicit German", () => {
    expect(initialModelForLanguage("small.en", "de")).toBe("small");
  });

  test("keeps English-only models for English locale variants", () => {
    expect(initialModelForLanguage("small.en", "en-US")).toBe("small.en");
  });

  test("keeps an already multilingual model unchanged", () => {
    expect(initialModelForLanguage("large-v3", "de")).toBe("large-v3");
  });
});
