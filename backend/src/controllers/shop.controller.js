import {query} from '../config/db.js';

function parseLocation(input) {
  const latitude = input.latitude === '' || input.latitude == null ? null : Number(input.latitude);
  const longitude = input.longitude === '' || input.longitude == null ? null : Number(input.longitude);
  if ((latitude === null) !== (longitude === null)) return {error:'Add both map coordinates, or leave both empty'};
  if (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) return {error:'Latitude must be between -90 and 90'};
  if (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) return {error:'Longitude must be between -180 and 180'};
  return {latitude,longitude};
}

export async function listShops(req,res){
  const {q='',city=''}=req.query;
  const rows=await query(`SELECT s.id,s.name,s.description,s.address,s.city,s.phone,s.rating,s.is_approved,s.latitude,s.longitude,u.name owner_name FROM laundry_shops s JOIN users u ON u.id=s.owner_id WHERE s.is_approved=1 AND (?='' OR s.name LIKE CONCAT('%',?,'%') OR s.city LIKE CONCAT('%',?,'%')) AND (?='' OR s.city LIKE CONCAT('%',?,'%')) ORDER BY s.rating DESC,s.created_at DESC`,[q,q,q,city,city]);
  res.json({shops:rows});
}

export async function myShop(req,res){
  const rows=await query('SELECT * FROM laundry_shops WHERE owner_id=? LIMIT 1',[req.user.id]);
  res.json({shop:rows[0]||null});
}

export async function createShop(req,res){
  const {name,description,address,city,phone}=req.body;
  if(!name||!address||!city)return res.status(400).json({message:'Shop name, address and city are required'});
  const location=parseLocation(req.body);
  if(location.error)return res.status(400).json({message:location.error});
  const old=await query('SELECT id FROM laundry_shops WHERE owner_id=?',[req.user.id]);
  if(old.length)return res.status(409).json({message:'You already have a shop profile'});
  const result=await query('INSERT INTO laundry_shops(owner_id,name,description,address,city,phone,latitude,longitude) VALUES(?,?,?,?,?,?,?,?)',[req.user.id,name,description||'',address,city,phone||'',location.latitude,location.longitude]);
  res.status(201).json({message:'Shop submitted for admin approval',shopId:result.insertId});
}

export async function updateShop(req,res){
  const {name,description,address,city,phone}=req.body;
  if(!name||!address||!city)return res.status(400).json({message:'Shop name, address and city are required'});
  const location=parseLocation(req.body);
  if(location.error)return res.status(400).json({message:location.error});
  const existing=await query('SELECT id FROM laundry_shops WHERE owner_id=? LIMIT 1',[req.user.id]);
  if(!existing.length)return res.status(404).json({message:'Create your shop profile first'});
  await query('UPDATE laundry_shops SET name=?,description=?,address=?,city=?,phone=?,latitude=?,longitude=? WHERE owner_id=?',[name,description||'',address,city,phone||'',location.latitude,location.longitude,req.user.id]);
  res.json({message:'Shop details updated'});
}

export async function services(req,res){
  const {shopId}=req.params;
  const rows=await query('SELECT id,name,description,price_per_kg,estimated_hours FROM services WHERE shop_id=? AND is_active=1 ORDER BY name',[shopId]);
  res.json({services:rows});
}

export async function addService(req,res){
  const shop=await query('SELECT id FROM laundry_shops WHERE owner_id=?',[req.user.id]);
  if(!shop.length)return res.status(400).json({message:'Create your shop profile first'});
  const {name,description,price_per_kg,estimated_hours}=req.body;
  if(!name||Number(price_per_kg)<=0)return res.status(400).json({message:'Service name and a valid price are required'});
  const result=await query('INSERT INTO services(shop_id,name,description,price_per_kg,estimated_hours) VALUES(?,?,?,?,?)',[shop[0].id,name,description||'',Number(price_per_kg),Number(estimated_hours)||24]);
  res.status(201).json({serviceId:result.insertId});
}
