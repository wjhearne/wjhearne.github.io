"use strict";

// Sentence copy is authored with its proper names and punctuation intact.
// Apply title case only to unpunctuated labels of four words or fewer.
const titleCaseSmallWords = new Set("a an and as at but by for from in into nor of on or over per the to via with within without yet".split(" "));
const titleCaseBoundary = /[!?;:·]|\.(?!\d)|[–—]/;
const sentencePunctuation = /[!?;()—…]|[.,:](?!\d)/;

function websiteCopyCase(text) {
  const tokens = [...text.matchAll(/&(?:[a-z]+|#\d+|#x[\da-f]+);|(?:[A-Z]\.){2,}|\d+(?:[.,:]\d+)+|[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)];
  const words = tokens.filter(match => !match[0].startsWith("&"));
  const punctuation = text.replaceAll(/&(?:[a-z]+|#\d+|#x[\da-f]+);|(?:[A-Z]\.){2,}/g, "");
  if (words.length >= 5 || sentencePunctuation.test(punctuation)) {
    const first = words[0];
    if (!first) return text;
    return text.slice(0, first.index) + first[0][0].toUpperCase() + text.slice(first.index + 1);
  }
  let result = "", cursor = 0;
  words.forEach((match, index) => {
    const word = match[0];
    const next = words[index + 1];
    const between = text.slice(cursor, match.index);
    const after = text.slice(match.index + word.length, next?.index);
    const lower = word.toLowerCase();
    const edge = index === 0 || !next || titleCaseBoundary.test(between) || titleCaseBoundary.test(after);
    const preserve = /^[A-Z\d]{2,}$/.test(word) || word.includes(".") || /[a-z][A-Z]/.test(word);
    const formatted = preserve ? word : !edge && titleCaseSmallWords.has(lower) ? lower :
      word.replace(/(^|-)(\p{L})/gu, (_, prefix, letter) => prefix + letter.toUpperCase());
    result += between + formatted;
    cursor = match.index + word.length;
  });
  return result + text.slice(cursor);
}
