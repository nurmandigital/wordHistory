import { describe, it, expect } from "vitest";
import {
  compareParagraphs,
  compareWords,
} from "../../src/services/compare.service.js";

describe("compareWords", () => {
  it("should return correct word changes when comparing two strings", () => {
    const oldText = "Hello world";
    const newText = "Hello brave new world";

    const result = compareWords(oldText, newText);

    expect(result).toEqual([
      { type: "unchanged", value: "Hello ", position: 0 },
      { type: "added", value: "brave new ", position: 6 },
      { type: "unchanged", value: "world", position: 16 },
    ]);
  });
});

describe("compareParagraphs", () => {
  it("should handle completely unchanged paragraphs", () => {
    const paras = ["Paragraph 1", "Paragraph 2"];
    const result = compareParagraphs(paras, paras);

    expect(result).toEqual([
      { type: "unchanged", value: "Paragraph 1", index: 0 },
      { type: "unchanged", value: "Paragraph 2", index: 1 },
    ]);
  });

  it("should handle added paragraphs", () => {
    const oldParas = ["Paragraph 1"];
    const newParas = ["Paragraph 1", "Paragraph 2"];
    const result = compareParagraphs(oldParas, newParas);

    expect(result).toEqual([
      { type: "unchanged", value: "Paragraph 1", index: 0 },
      { type: "added", value: "Paragraph 2", index: 1 },
    ]);
  });

  it("should handle removed paragraphs", () => {
    const oldParas = ["Paragraph 1", "Paragraph 2"];
    const newParas = ["Paragraph 1"];
    const result = compareParagraphs(oldParas, newParas);

    expect(result).toEqual([
      { type: "unchanged", value: "Paragraph 1", index: 0 },
      { type: "removed", value: "Paragraph 2", index: 1 },
    ]);
  });

  it("should handle modified paragraphs (treated as removed then added by diffArrays)", () => {
    const oldParas = ["Old paragraph"];
    const newParas = ["New paragraph"];
    const result = compareParagraphs(oldParas, newParas);

    expect(result).toEqual([
      { type: "removed", value: "Old paragraph", index: 0 },
      { type: "added", value: "New paragraph", index: 0 },
    ]);
  });

  it("should handle mixed changes correctly", () => {
    const oldParas = ["Unchanged", "Removed paragraph", "Another unchanged"];
    const newParas = ["Unchanged", "Added paragraph", "Another unchanged"];
    const result = compareParagraphs(oldParas, newParas);

    expect(result).toEqual([
      { type: "unchanged", value: "Unchanged", index: 0 },
      { type: "removed", value: "Removed paragraph", index: 1 },
      { type: "added", value: "Added paragraph", index: 1 },
      { type: "unchanged", value: "Another unchanged", index: 2 },
    ]);
  });
});
