CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE debts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  description TEXT,
  paid BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
