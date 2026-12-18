#!/usr/bin/env node
// Entry: Fastest Log Secret Redactor - mask PII and keys.
// Replacements run in exact order: API tokens, emails, 16-digit cards.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const KEY_RE = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

const VERSION = '1.1.0';

function redactLine(line) {
  return line
    .replace(KEY_RE, '[KEY]')
    .replace(EMAIL_RE, '[EMAIL]')
    .replace(CARD_RE, '[CARD]');
}

function redact(text) {
  // Replacements never span a newline, so line-wise masking is byte-identical.
  return text.split('\n').map(redactLine).join('\n');
}

function readInput() {
  const dir = '/input';
  if (existsSync(dir)) {
    const files = readdirSync(dir).filter((f) => !f.startsWith('.'));
    if (files.length) return { text: readFileSync(join(dir, files[0]), 'utf8'), name: files[0] };
  }
  return { text: readFileSync(0, 'utf8'), name: null };
}

function writeOutput(text, name) {
  if (!name) { process.stdout.write(text); return; }
  mkdirSync('/output', { recursive: true });
  writeFileSync(join('/output', name.replace(/\.in$/, '.out')), text);
}

const input = readInput();
writeOutput(redact(input.text), input.name);
