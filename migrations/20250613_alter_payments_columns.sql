-- Migration: Increase length of status and stripe_payment_id in payments table
ALTER TABLE payments
  ALTER COLUMN status TYPE VARCHAR(255),
  ALTER COLUMN stripe_payment_id TYPE VARCHAR(255);
