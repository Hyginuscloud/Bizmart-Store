export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized: string;
}

const DISPOSABLE_OR_TEST_DOMAINS = new Set([
  'test.com',
  'test.org',
  'test.net',
  'testing.com',
  'example.com',
  'example.org',
  'example.net',
  'fake.com',
  'faker.com',
  'fakeemail.com',
  'fakemail.com',
  'fakemail.net',
  'sample.com',
  'demo.com',
  'dummy.com',
  'placeholder.com',
  'domain.com',
  'email.com',
  'mail.com',
  'none.com',
  'null.com',
  'invalid.com',
  'asdf.com',
  'qwerty.com',
  'abc.com',
  'abcd.com',
  'xyz.com',
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'guerrillamail.com',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamail.de',
  'sharklasers.com',
  'grr.la',
  'tempmail.com',
  'temp-mail.org',
  'temp-mail.io',
  'tempmail.net',
  '10minutemail.com',
  '10minutemail.net',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
  'trashmail.com',
  'trashmail.net',
  'trashmail.de',
  'throwaway.email',
  'throwawaymail.com',
  'getnada.com',
  'nada.email',
  'dispostable.com',
  'maildrop.cc',
  'fakeinbox.com',
  'emailondeck.com',
  'mintemail.com',
  'mailnesia.com',
  'mohmal.com',
  'burnermail.io',
  'inboxkitten.com',
  'mytemp.email',
  'spamgourmet.com',
  'harakirimail.com',
  'mailcatch.com',
  'getairmail.com',
  'tempinbox.com',
  'spambox.us',
  'mailnull.com',
  'spamfree24.org',
  'dropmail.me',
  'crazymailing.com',
  'emailfake.com',
  'generator.email',
  'guerrillamailblock.com'
]);

const BLOCKED_TLDS = new Set([
  'test',
  'example',
  'invalid',
  'localhost',
  'local',
  'fake',
  'dummy',
  'onion'
]);

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'iclod.com': 'icloud.com'
};

const BLOCKED_LOCAL_WORDS = new Set([
  'test',
  'testing',
  'tester',
  'fake',
  'dummy',
  'sample',
  'demo',
  'example',
  'asdf',
  'asdfg',
  'asdfgh',
  'qwerty',
  'abc',
  'abcd',
  'abcde',
  'xyz',
  'user',
  'username',
  'guest',
  'admin',
  'root',
  'noreply',
  'no-reply',
  'donotreply',
  'none',
  'null',
  'spam',
  'temp',
  'tempmail',
  'throwaway',
  'nobody',
  'someone',
  'yourname',
  'youremail',
  'name',
  'email',
  'mail',
  'info',
  'invalid'
]);

const BLOCKED_DOMAIN_NAMES = new Set([
  'test',
  'testing',
  'fake',
  'faker',
  'dummy',
  'sample',
  'demo',
  'example',
  'asdf',
  'qwerty',
  'abcd',
  'none',
  'null',
  'tempmail',
  'throwaway',
  'mailinator',
  'yopmail',
  'guerrillamail',
  'trashmail',
  'fakeinbox',
  'maildrop',
  '10minutemail'
]);

export function validateRealName(name: string): ValidationResult {
  const normalized = name.trim().replace(/\s+/g, ' ');
  if (!normalized || normalized.length < 3) {
    return { valid: false, error: 'Please enter your real full name (at least 3 characters).', normalized };
  }
  if (!/[a-zA-Z]{2,}/.test(normalized)) {
    return { valid: false, error: 'Please enter a valid name using real letters.', normalized };
  }
  const lower = normalized.toLowerCase();
  if (
    /^(test|testing|fake|dummy|sample|demo|asdf|qwerty|abc|user|admin|none|null)(\s+(user|name|test|account|123))?$/i.test(lower) ||
    /^([a-z])\1{2,}$/i.test(lower.replace(/\s/g, ''))
  ) {
    return { valid: false, error: 'Test or placeholder names are not allowed. Please enter your real name.', normalized };
  }
  return { valid: true, normalized };
}

export function validateRealEmail(email: string): ValidationResult {
  const normalized = email.trim().toLowerCase();

  if (!normalized) {
    return { valid: false, error: 'Please enter your real email address.', normalized };
  }

  // Strict RFC-style format check (no spaces, single @, valid TLD)
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,15}$/;
  if (!emailRegex.test(normalized) || normalized.includes('..')) {
    return { valid: false, error: 'Please enter a valid email address (e.g., chinelo.eze@gmail.com).', normalized };
  }

  const [localPart, domain] = normalized.split('@');
  if (!localPart || !domain) {
    return { valid: false, error: 'Invalid email address format.', normalized };
  }

  if (localPart.startsWith('.') || localPart.endsWith('.') || domain.startsWith('.') || domain.endsWith('.')) {
    return { valid: false, error: 'Email address cannot start or end with a dot.', normalized };
  }

  if (localPart.length < 3) {
    return { valid: false, error: 'Please use your real personal or business email address.', normalized };
  }

  // Reject digits-only or single repeated character local parts
  const localAlphaNum = localPart.replace(/[._%+-]/g, '');
  if (/^\d+$/.test(localAlphaNum)) {
    return { valid: false, error: 'Test or numbers-only email addresses are not accepted.', normalized };
  }
  if (/^([a-z0-9])\1+$/.test(localAlphaNum)) {
    return { valid: false, error: 'Please enter a real email address (repeated characters are not accepted).', normalized };
  }

  // Reject test/placeholder local parts
  const localBase = localPart.split('+')[0].replace(/[._-]/g, '');
  if (
    BLOCKED_LOCAL_WORDS.has(localPart) ||
    BLOCKED_LOCAL_WORDS.has(localBase) ||
    /^(test|testing|fake|dummy|sample|demo|temp|asdf|qwerty|mailtest|mytest|noemail|nomail)\d*$/i.test(localBase)
  ) {
    return { valid: false, error: 'Test or placeholder email addresses are not accepted. Please use your real email.', normalized };
  }

  // Check common typos
  if (COMMON_DOMAIN_TYPOS[domain]) {
    return {
      valid: false,
      error: `Did you mean ${localPart}@${COMMON_DOMAIN_TYPOS[domain]}? Please check your email domain.`,
      normalized
    };
  }

  // Reject invalid/reserved/test TLDs
  const domainParts = domain.split('.');
  const tld = domainParts[domainParts.length - 1];
  const domainName = domainParts[0];
  if (domainParts.some((label) => label.length < 2 || label.startsWith('-') || label.endsWith('-'))) {
    return { valid: false, error: 'Please enter a valid email domain.', normalized };
  }
  if (BLOCKED_TLDS.has(tld)) {
    return { valid: false, error: 'Test or reserved email domains are not accepted.', normalized };
  }

  // Reject disposable / temporary / test domains
  if (
    DISPOSABLE_OR_TEST_DOMAINS.has(domain) ||
    BLOCKED_DOMAIN_NAMES.has(domainName) ||
    /^([a-z])\1+$/.test(domainName) ||
    /(tempmail|temp-mail|mailinator|guerrillamail|yopmail|throwaway|fakeinbox|trashmail)/i.test(domain)
  ) {
    return {
      valid: false,
      error: 'Temporary, disposable, or test email addresses are not accepted. Please use a real email (e.g., Gmail, Yahoo, Outlook, or your domain).',
      normalized
    };
  }

  return { valid: true, normalized };
}

function hasSequentialRun(digits: string, minRun = 6): boolean {
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < digits.length; i++) {
    const prev = digits.charCodeAt(i - 1);
    const curr = digits.charCodeAt(i);
    if (curr === prev + 1) {
      asc++;
      desc = 1;
    } else if (curr === prev - 1) {
      desc++;
      asc = 1;
    } else {
      asc = 1;
      desc = 1;
    }
    if (asc >= minRun || desc >= minRun) return true;
  }
  return false;
}

const KNOWN_FAKE_NUMBERS = new Set([
  '08000000000',
  '08012345678',
  '08098765432',
  '07012345678',
  '09012345678',
  '08123456789',
  '08100000000',
  '09000000000',
  '07000000000',
  '2348000000000',
  '2348012345678',
  '2348123456789',
  '2347012345678',
  '2349012345678',
  '0123456789',
  '1234567890',
  '01234567890',
  '9876543210',
  '09876543210'
]);

const VALID_NG_PREFIXES = new Set(['070', '080', '081', '090', '091']);

export function validateRealPhone(phone: string): ValidationResult {
  const trimmed = phone.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your real phone number.', normalized: '' };
  }

  // Only allow digits, spaces, hyphens, parentheses, and optional leading +
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) {
    return { valid: false, error: 'Phone number can only contain digits, spaces, hyphens, or a leading +.', normalized: trimmed };
  }

  const digits = trimmed.replace(/\D/g, '');
  const hasPlus = trimmed.startsWith('+');

  if (digits.length < 10 || digits.length > 15) {
    return { valid: false, error: 'Please enter a valid phone number (10 to 15 digits, e.g. 08031234567 or +2348031234567).', normalized: trimmed };
  }

  // Reject known fake numbers immediately
  if (KNOWN_FAKE_NUMBERS.has(digits)) {
    return { valid: false, error: 'Fake or placeholder phone numbers are not accepted. Please enter your real number.', normalized: trimmed };
  }

  // Check Nigerian local numbers (starts with 0)
  if (!hasPlus && digits.startsWith('0')) {
    if (digits.length !== 11) {
      return { valid: false, error: 'Nigerian local phone numbers must be 11 digits (e.g., 08031234567).', normalized: trimmed };
    }
    const prefix = digits.slice(0, 3);
    if (!VALID_NG_PREFIXES.has(prefix)) {
      return { valid: false, error: 'Please enter a valid Nigerian mobile prefix (070, 080, 081, 090, or 091) or use international +country code.', normalized: trimmed };
    }
    if (digits.startsWith('0800')) {
      return { valid: false, error: 'Toll-free or placeholder 0800 numbers cannot be used for registration.', normalized: trimmed };
    }
  } else if (digits.startsWith('234')) {
    // Nigerian international format
    if (digits.length === 14 && digits.startsWith('2340')) {
      return { valid: false, error: 'Remove the extra 0 after +234 (e.g., +2348031234567).', normalized: trimmed };
    }
    if (digits.length !== 13) {
      return { valid: false, error: 'Nigerian international numbers must be +234 followed by 10 digits (e.g., +2348031234567).', normalized: trimmed };
    }
    const ngPrefix = `0${digits.slice(3, 5)}`;
    if (!VALID_NG_PREFIXES.has(ngPrefix)) {
      return { valid: false, error: 'Please enter a valid Nigerian mobile number after +234.', normalized: trimmed };
    }
  } else if (hasPlus && digits.startsWith('0')) {
    return { valid: false, error: 'Invalid international phone format. Remove the leading 0 after +.', normalized: trimmed };
  } else if (!hasPlus && !digits.startsWith('0')) {
    // Bare digits without + or leading 0 — require at least 10 digits, cannot be fake patterns
    if (digits.length < 10) {
      return { valid: false, error: 'Please include your country code or leading 0.', normalized: trimmed };
    }
  }

  // Reject all-identical digits or fewer than 4 unique digits
  const uniqueDigits = new Set(digits.split(''));
  if (uniqueDigits.size < 4) {
    return { valid: false, error: 'Fake or repeated-digit phone numbers are not accepted. Please enter your real number.', normalized: trimmed };
  }

  // Inspect subscriber tail (last 7 digits) for fake repeated/pattern digits
  const tail = digits.slice(-7);
  if (/^(\d)\1{5,}$/.test(tail) || new Set(tail.split('')).size <= 2) {
    return { valid: false, error: 'Placeholder phone numbers are not accepted. Please enter an active real phone number.', normalized: trimmed };
  }

  // Reject 6+ repeated digits in a row anywhere
  if (/(\d)\1{5,}/.test(digits)) {
    return { valid: false, error: 'Fake or repeated-digit phone numbers are not accepted.', normalized: trimmed };
  }

  // Reject sequential runs (e.g., 123456, 456789, 987654)
  if (hasSequentialRun(digits, 6)) {
    return { valid: false, error: 'Sequential/test phone numbers are not accepted. Please enter your real phone number.', normalized: trimmed };
  }

  // Reject repeating 2-digit or 3-digit patterns in subscriber number (e.g., 12121212, 12312312)
  const subscriber = digits.slice(-8);
  if (/^(\d{2})\1{2,}/.test(subscriber) || /^(\d{3})\1{2,}/.test(subscriber)) {
    return { valid: false, error: 'Pattern/test phone numbers are not accepted. Please enter your real phone number.', normalized: trimmed };
  }

  // Reject US fictional 555-01xx range
  if ((digits.startsWith('1') && digits.length === 11 && /55501\d{2}$/.test(digits)) || /^(\d{3})55501\d{2}$/.test(digits)) {
    return { valid: false, error: 'Fake/fictional phone numbers are not accepted.', normalized: trimmed };
  }

  const normalized = digits.startsWith('234')
    ? `+${digits}`
    : !hasPlus && digits.startsWith('0') && digits.length === 11
      ? `+234${digits.slice(1)}`
      : hasPlus
        ? `+${digits}`
        : digits;

  return { valid: true, normalized };
}
