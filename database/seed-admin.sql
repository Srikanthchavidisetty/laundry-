-- Register an account with this address first, then run this against
-- the same database configured by backend DB_NAME.
UPDATE users SET role='admin' WHERE email='admin@gmail.com';
