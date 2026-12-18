import {query} from '../config/db.js';
export async function overview(req,res){
 const [users,shops,bookings,revenue]=await Promise.all([
  query('SELECT COUNT(*) total FROM users'),query('SELECT COUNT(*) total FROM laundry_shops'),query('SELECT COUNT(*) total FROM bookings'),query("SELECT COALESCE(SUM(total_amount),0) total FROM bookings WHERE status <> 'cancelled'")
 ]);
 res.json({stats:{users:users[0].total,shops:shops[0].total,bookings:bookings[0].total,revenue:revenue[0].total}});
}
export async function pendingShops(req,res){res.json({shops:await query('SELECT s.*,u.name owner_name,u.email owner_email FROM laundry_shops s JOIN users u ON u.id=s.owner_id WHERE s.is_approved=0 ORDER BY s.created_at')});}
export async function approveShop(req,res){await query('UPDATE laundry_shops SET is_approved=1 WHERE id=?',[req.params.id]);res.json({message:'Shop approved'});}
export async function users(req,res){res.json({users:await query('SELECT id,name,email,phone,role,is_active,created_at FROM users ORDER BY created_at DESC LIMIT 300')});}
