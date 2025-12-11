

export const TENANT_BUY_PRICE = 10000000; // 10 Million NAM
export const TENANT_MAX_COMPANIES = 5;
export const TENANT_PROFIT_TIME_SEC = 3600; // 1 hour

// Citizen effect on Tenant: 
// The prompt didn't strictly specify the math for tenant citizens, 
// but said "Tenant profit... depends on sum of market caps... Tenant uses employees".
// Let's assume each citizen increases the payout efficiency by 10% (multiplier).
export const TENANT_CITIZEN_BONUS_PERCENT = 0.1; 
