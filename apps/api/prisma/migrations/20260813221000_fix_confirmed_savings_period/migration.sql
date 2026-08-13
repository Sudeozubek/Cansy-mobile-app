-- Pre-fix: confirmed_cancel SavingsEvent rows stored the annualized total
-- (calculateConfirmedSavings passed periodMonths=12 → full year for monthly plans).
-- Correct value = one billing charge from the linked subscription.

UPDATE "SavingsEvent" se
SET
  amount = s.amount,
  "periodMonths" = CASE s."billingCycle"
    WHEN 'weekly' THEN 1
    WHEN 'monthly' THEN 1
    WHEN 'quarterly' THEN 3
    WHEN 'yearly' THEN 12
  END
FROM "Subscription" s
WHERE se."subscriptionId" = s.id
  AND se.reason = 'confirmed_cancel'
  AND se.amount > s.amount * 1.01;
