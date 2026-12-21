import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import {pool} from './config/db.js';

const port=process.env.PORT||5000;

async function ensureShopLocationColumns(){
  const [tables]=await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='laundry_shops'"
  );
  if(!tables.length)return;
  const [columns]=await pool.query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='laundry_shops'"
  );
  const existing=new Set(columns.map(column=>column.COLUMN_NAME));
  if(!existing.has('latitude'))await pool.query('ALTER TABLE laundry_shops ADD COLUMN latitude DECIMAL(10,7) NULL');
  if(!existing.has('longitude'))await pool.query('ALTER TABLE laundry_shops ADD COLUMN longitude DECIMAL(10,7) NULL');
}

try{
  await pool.query('SELECT 1');
  await ensureShopLocationColumns();
  console.log('MySQL connected');
  app.listen(port,()=>console.log(`API running at http://localhost:${port}/api/health`));
}catch(error){
  console.error('Startup failed. Check MySQL and backend/.env',error.message);
  process.exit(1);
}
