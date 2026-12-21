import {pool,query} from '../config/db.js';
const stages=['placed','confirmed','picked_up','washing','ready','out_for_delivery','delivered','cancelled'];
export async function createBooking(req,res){
 const {shop_id,service_id,quantity_kg,pickup_address,pickup_date,pickup_slot,notes}=req.body;const kg=Number(quantity_kg);
 if(!shop_id||!service_id||!Number.isFinite(kg)||kg<=0||!pickup_address||!pickup_date||!pickup_slot)return res.status(400).json({message:'Complete all required booking details'});
 const conn=await pool.getConnection();
 try{await conn.beginTransaction();
  const [sv]=await conn.execute('SELECT s.id,s.name,s.price_per_kg,sh.is_approved FROM services s JOIN laundry_shops sh ON sh.id=s.shop_id WHERE s.id=? AND s.shop_id=? AND s.is_active=1',[service_id,shop_id]);
  if(!sv.length||!sv[0].is_approved)throw Object.assign(new Error('Selected service is unavailable'),{status:400});
  const total=Number((sv[0].price_per_kg*kg).toFixed(2));const token='LD-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const [b]=await conn.execute("INSERT INTO bookings(customer_id,shop_id,token,status,quantity_kg,total_amount,pickup_address,pickup_date,pickup_slot,notes,payment_method,payment_status) VALUES(?,?,?,'placed',?,?,?,?,?,?,'cod','pending')",[req.user.id,shop_id,token,kg,total,pickup_address,pickup_date,pickup_slot,notes||'']);
  await conn.execute('INSERT INTO booking_items(booking_id,service_id,service_name,price_per_kg,quantity_kg,line_total) VALUES(?,?,?,?,?,?)',[b.insertId,service_id,sv[0].name,sv[0].price_per_kg,kg,total]);
  await conn.execute('INSERT INTO notifications(user_id,title,message) VALUES(?,?,?)',[req.user.id,'Booking placed',`Your booking ${token} has been placed.`]);await conn.commit();
  res.status(201).json({message:'Booking placed successfully',booking:{id:b.insertId,token,total_amount:total,status:'placed'}});
 }catch(e){await conn.rollback();throw e;}finally{conn.release();}
}
export async function myBookings(req,res){let sql='SELECT b.*,s.name shop_name,s.phone shop_phone,s.address shop_address,s.city shop_city,s.latitude shop_latitude,s.longitude shop_longitude FROM bookings b JOIN laundry_shops s ON s.id=b.shop_id';let args=[];if(req.user.role==='customer'){sql+=' WHERE b.customer_id=?';args=[req.user.id];}else if(req.user.role==='owner'){sql+=' WHERE s.owner_id=?';args=[req.user.id];}else if(req.user.role==='delivery'){sql+=\" WHERE b.status NOT IN ('delivered','cancelled')\";}else if(req.user.role==='admin'){}else{return res.json({bookings:[]});}sql+=' ORDER BY b.created_at DESC';res.json({bookings:await query(sql,args)});}
export async function updateStatus(req,res){const {status}=req.body;if(!stages.includes(status))return res.status(400).json({message:'Invalid booking status'});const rows=await query('SELECT b.id,b.customer_id,s.owner_id FROM bookings b JOIN laundry_shops s ON s.id=b.shop_id WHERE b.id=?',[req.params.id]);if(!rows.length)return res.status(404).json({message:'Booking not found'});if(req.user.role!=='admin'&&rows[0].owner_id!==req.user.id)return res.status(403).json({message:'Not permitted'});await query('UPDATE bookings SET status=? WHERE id=?',[status,req.params.id]);await query('INSERT INTO notifications(user_id,title,message) VALUES(?,?,?)',[rows[0].customer_id,'Order update',`Your booking status is now ${status.replaceAll('_',' ')}.`]);res.json({message:'Booking status updated'});}
