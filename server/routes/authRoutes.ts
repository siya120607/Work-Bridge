import express from 'express';
import { db, toSafeUser } from '../db.ts';
import type { SupportedLanguage, UserRole, UserRow } from '../db.ts';
import {
  clearSessionCookie,
  createUserSession,
  deleteSessionFromRequest,
  hashPassword,
  requireAuth,
  verifyPassword,
} from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { activeSmsProvider, generateSixDigitOtp } from '../services/smsProvider.ts';

const router = express.Router();

const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 3;

function sanitizeText(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function isValidMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
}

function normalizeMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

async function issueOtpForUser(userId: number, mobile: string) {
  db.prepare('DELETE FROM otp_codes WHERE user_id = ? AND verified_at IS NULL').run(userId);
  const code = generateSixDigitOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000).toISOString();

  db.prepare(
    'INSERT INTO otp_codes (user_id, mobile, code, attempts, max_attempts, expires_at) VALUES (?, ?, ?, 0, ?, ?)'
  ).run(userId, mobile, code, MAX_OTP_ATTEMPTS, expiresAt);

  const dispatch = await activeSmsProvider.sendOtp(mobile, code);
  return {
    expiresAt,
    maxAttempts: MAX_OTP_ATTEMPTS,
    ...dispatch,
  };
}

router.post('/register', async (req, res) => {
  try {
    const realName = sanitizeText(req.body?.realName);
    const username = sanitizeText(req.body?.username).toLowerCase();
    const rawMobile = sanitizeText(req.body?.mobile);
    const city = sanitizeText(req.body?.city);
    const role = sanitizeText(req.body?.role) as UserRole;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';
    const preferredLanguage = (['en', 'hi', 'kn'].includes(req.body?.preferredLanguage)
      ? req.body.preferredLanguage
      : 'en') as SupportedLanguage;

    if (realName.length < 2 || realName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      res.status(400).json({ error: 'Username must be 3–30 characters using letters, numbers, or underscores.' });
      return;
    }
    if (!isValidMobile(rawMobile)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (city.length < 2 || city.length > 60) {
      res.status(400).json({ error: 'Please enter your city or town.' });
      return;
    }
    if (role !== 'worker' && role !== 'employer') {
      res.status(400).json({ error: 'Account type must be Worker or Employer.' });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username) as { id: number } | undefined;
    if (existing) {
      res.status(409).json({ error: 'This username is already taken. Please choose another.' });
      return;
    }

    const mobile = normalizeMobile(rawMobile);
    const passwordHash = await hashPassword(password);

    const insertResult = db
      .prepare(
        `INSERT INTO users (real_name, username, mobile, city, role, password_hash, preferred_language, is_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(realName, username, mobile, city, role, passwordHash, preferredLanguage);

    const userId = Number(insertResult.lastInsertRowid);
    const otpInfo = await issueOtpForUser(userId, mobile);

    res.status(201).json({
      requiresOtp: true,
      username,
      mobile,
      otp: otpInfo,
    });
  } catch (err) {
    console.error('[WorkBridge] Registration error:', err);
    res.status(500).json({ error: 'Could not register account. Please try again.' });
  }
});

router.post('/verify-otp', (req, res) => {
  try {
    const username = sanitizeText(req.body?.username).toLowerCase();
    const code = sanitizeText(req.body?.code);

    if (!username || !/^\d{6}$/.test(code)) {
      res.status(400).json({ error: 'Enter your username and the 6-digit verification code.' });
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const otpRecord = db
      .prepare(
        `SELECT * FROM otp_codes
         WHERE user_id = ? AND verified_at IS NULL
         ORDER BY id DESC LIMIT 1`
      )
      .get(user.id) as
      | {
          id: number;
          code: string;
          attempts: number;
          max_attempts: number;
          expires_at: string;
        }
      | undefined;

    if (!otpRecord) {
      res.status(400).json({ error: 'No active verification code found. Please request a new code.' });
      return;
    }

    if (new Date(otpRecord.expires_at).getTime() <= Date.now()) {
      res.status(400).json({ error: 'Verification code has expired. Please request a new code.', expired: true });
      return;
    }

    if (otpRecord.attempts >= otpRecord.max_attempts) {
      res.status(429).json({
        error: 'Maximum verification attempts exceeded. Please request a new code.',
        attemptsExhausted: true,
      });
      return;
    }

    if (otpRecord.code !== code) {
      const nextAttempts = otpRecord.attempts + 1;
      db.prepare('UPDATE otp_codes SET attempts = ? WHERE id = ?').run(nextAttempts, otpRecord.id);
      const remaining = Math.max(0, otpRecord.max_attempts - nextAttempts);
      res.status(400).json({
        error:
          remaining > 0
            ? `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
            : 'Incorrect verification code. Maximum attempts reached. Please request a new code.',
        remainingAttempts: remaining,
      });
      return;
    }

    const verifyTx = db.transaction(() => {
      db.prepare("UPDATE otp_codes SET verified_at = datetime('now') WHERE id = ?").run(otpRecord.id);
      db.prepare('UPDATE users SET is_verified = 1 WHERE id = ?').run(user.id);
    });
    verifyTx();

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as UserRow;
    const token = createUserSession(req, res, updatedUser.id);

    res.json({ user: toSafeUser(updatedUser), token });
  } catch (err) {
    console.error('[WorkBridge] OTP verify error:', err);
    res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

router.post('/resend-otp', async (req, res) => {
  try {
    const username = sanitizeText(req.body?.username).toLowerCase();
    if (!username) {
      res.status(400).json({ error: 'Username is required.' });
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const otpInfo = await issueOtpForUser(user.id, user.mobile);
    res.json({
      username: user.username,
      mobile: user.mobile,
      otp: otpInfo,
    });
  } catch (err) {
    console.error('[WorkBridge] OTP resend error:', err);
    res.status(500).json({ error: 'Could not resend verification code.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const username = sanitizeText(req.body?.username).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
    if (!user) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    if (!user.is_verified) {
      const otpInfo = await issueOtpForUser(user.id, user.mobile);
      res.status(403).json({
        requiresOtp: true,
        username: user.username,
        mobile: user.mobile,
        otp: otpInfo,
        error: 'Please complete Demo OTP verification to activate your account.',
      });
      return;
    }

    const token = createUserSession(req, res, user.id);
    res.json({ user: toSafeUser(user), token });
  } catch (err) {
    console.error('[WorkBridge] Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

router.post('/logout', (req, res) => {
  deleteSessionFromRequest(req, res);
  res.json({ success: true });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

router.patch('/language', requireAuth, (req: AuthenticatedRequest, res) => {
  const lang = req.body?.preferredLanguage;
  if (lang !== 'en' && lang !== 'hi' && lang !== 'kn') {
    res.status(400).json({ error: 'Unsupported language.' });
    return;
  }

  db.prepare('UPDATE users SET preferred_language = ? WHERE id = ?').run(lang, req.user!.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as UserRow;
  res.json({ user: toSafeUser(updated) });
});

router.delete('/account', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmationText = sanitizeText(req.body?.confirmationText);

    if (confirmationText !== 'DELETE') {
      res.status(400).json({ error: 'Please type DELETE in capital letters to confirm account deletion.' });
      return;
    }
    if (!password) {
      res.status(400).json({ error: 'Please enter your current password to confirm.' });
      return;
    }

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as UserRow | undefined;
    if (!userRow) {
      clearSessionCookie(req, res);
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const passwordMatches = await verifyPassword(password, userRow.password_hash);
    if (!passwordMatches) {
      res.status(401).json({ error: 'Current password is incorrect. Account was not deleted.' });
      return;
    }

    const deleteAccountTx = db.transaction(() => {
      if (userRow.role === 'worker') {
        const appRows = db
          .prepare('SELECT id FROM applications WHERE worker_id = ?')
          .all(userRow.id) as Array<{ id: number }>;

        for (const appRow of appRows) {
          db.prepare('DELETE FROM notifications WHERE related_application_id = ?').run(appRow.id);
        }

        // Remove any employer-facing notifications referencing this worker's username
        db.prepare(
          "DELETE FROM notifications WHERE type = 'application_received' AND message LIKE ?"
        ).run(`%(@${userRow.username})%`);

        db.prepare('DELETE FROM applications WHERE worker_id = ?').run(userRow.id);
      } else {
        const jobRows = db
          .prepare('SELECT id FROM jobs WHERE employer_id = ?')
          .all(userRow.id) as Array<{ id: number }>;

        for (const jobRow of jobRows) {
          const jobApps = db
            .prepare('SELECT id FROM applications WHERE job_id = ?')
            .all(jobRow.id) as Array<{ id: number }>;
          for (const appRow of jobApps) {
            db.prepare('DELETE FROM notifications WHERE related_application_id = ?').run(appRow.id);
          }
          db.prepare('DELETE FROM notifications WHERE related_job_id = ?').run(jobRow.id);
          db.prepare('DELETE FROM applications WHERE job_id = ?').run(jobRow.id);
        }

        db.prepare('DELETE FROM jobs WHERE employer_id = ?').run(userRow.id);
      }

      db.prepare('DELETE FROM notifications WHERE user_id = ?').run(userRow.id);
      db.prepare('DELETE FROM otp_codes WHERE user_id = ?').run(userRow.id);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userRow.id);
      db.prepare('DELETE FROM users WHERE id = ?').run(userRow.id);
    });

    deleteAccountTx.immediate();
    clearSessionCookie(req, res);

    res.json({
      success: true,
      message:
        'Your account and all associated personal information and activity data have been permanently deleted from WorkBridge.',
    });
  } catch (err) {
    console.error('[WorkBridge] Account deletion error');
    res.status(500).json({ error: 'Could not delete account. Please try again.' });
  }
});

export default router;
