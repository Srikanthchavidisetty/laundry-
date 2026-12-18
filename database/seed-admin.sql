USE smart_laundry_db;
-- Create the first admin using the register API with role=customer, then run this UPDATE.
-- Replace admin@example.com with the email used during registration.
UPDATE users SET role='admin' WHERE email='srikant@example.com';
