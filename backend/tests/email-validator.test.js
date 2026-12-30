import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { isValidEmail, EMAIL_REGEX, EMAIL_MAX_LENGTH } from '../utils/emailValidator.js';

describe('isValidEmail — valid formats are preserved', () => {
  it('accepts normal valid emails', () => {
    assert.equal(isValidEmail('user@example.com'), true);
    assert.equal(isValidEmail('first.last@sub.domain.org'), true);
    assert.equal(isValidEmail('a_b%c-d@e-f.co'), true);
    assert.equal(isValidEmail('x@domain.co'), true);
    assert.equal(isValidEmail('user+tag@example.co.uk'), true);
  });

  it('accepts an email of exactly EMAIL_MAX_LENGTH characters', () => {
    const maxEmail = 'a'.repeat(EMAIL_MAX_LENGTH - '@example.com'.length) + '@example.com';
    assert.equal(maxEmail.length, EMAIL_MAX_LENGTH);
    assert.equal(isValidEmail(maxEmail), true);
  });
});

describe('isValidEmail — consecutive dots are rejected', () => {
  it('rejects consecutive dots in the local part', () => {
    assert.equal(isValidEmail('a..b@example.com'), false);
    assert.equal(isValidEmail('.a@example.com'), false);
    assert.equal(isValidEmail('a.@example.com'), false);
  });

  it('rejects consecutive dots in the domain', () => {
    assert.equal(isValidEmail('user@example..com'), false);
    assert.equal(isValidEmail('user@exam..ple.com'), false);
  });
});

describe('isValidEmail — domain labels and TLD are validated', () => {
  it('rejects a single-label domain (no dot)', () => {
    assert.equal(isValidEmail('missing@domain'), false);
  });

  it('rejects a one-letter TLD', () => {
    assert.equal(isValidEmail('user@example.c'), false);
  });

  it('rejects domain labels with leading or trailing hyphens', () => {
    assert.equal(isValidEmail('user@-bad.com'), false);
    assert.equal(isValidEmail('user@bad-.com'), false);
  });

  it('rejects empty domain labels', () => {
    assert.equal(isValidEmail('user@.example.com'), false);
    assert.equal(isValidEmail('user@example.com.'), false);
  });

  it('rejects malformed input', () => {
    for (const bad of [
      'plainaddress',
      'missing@domain',
      'a@b',
      'a b@c.com',
      'user name@example.com',
      '@example.com',
      'a@',
      '',
      '   ',
    ]) {
      assert.equal(isValidEmail(bad), false, JSON.stringify(bad));
    }
  });
});

describe('isValidEmail — length limit', () => {
  it('rejects an email longer than EMAIL_MAX_LENGTH', () => {
    const tooLong = 'x'.repeat(EMAIL_MAX_LENGTH) + '@example.com';
    assert.equal(tooLong.length > EMAIL_MAX_LENGTH, true);
    assert.equal(isValidEmail(tooLong), false);
  });
});

describe('EMAIL_REGEX (Mongoose schema match)', () => {
  it('accepts the same valid emails', () => {
    assert.equal(EMAIL_REGEX.test('user@example.com'), true);
    assert.equal(EMAIL_REGEX.test('first.last@sub.domain.org'), true);
  });

  it('rejects consecutive dots and invalid domains', () => {
    assert.equal(EMAIL_REGEX.test('user@example..com'), false);
    assert.equal(EMAIL_REGEX.test('user@example.c'), false);
    assert.equal(EMAIL_REGEX.test('a@-bad.com'), false);
    assert.equal(EMAIL_REGEX.test('missing@domain'), false);
  });
});
