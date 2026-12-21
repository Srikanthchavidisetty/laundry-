import{useEffect,useState}from'react';
import{MapPin,ArrowUpRight,Search,Star}from'lucide-react';
import{api}from'../services/api';
import{useAuth}from'../context/AuthContext';

function shopMapUrl(shop){
  const place=shop.latitude!=null&&shop.longitude!=null
    ? `${shop.latitude},${shop.longitude}`
    : `${shop.address}, ${shop.city}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}

export default function Shops(){
  const[shops,setShops]=useState([]);
  const[q,setQ]=useState('');
  const[error,setError]=useState('');
  const{user}=useAuth();

  async function load(){
    try{
      setShops((await api(`/shops?q=${encodeURIComponent(q)}`)).shops);
      setError('');
    }catch(problem){
      setError(problem.message);
    }
  }

  useEffect(()=>{load();},[]);

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">DISCOVER LOCAL CARE</span>
        <h1>Find your laundry partner</h1>
        <p>Compare trusted shops and choose the service that fits your day.</p>
      </div>
    </div>
    <div className="search-bar">
      <Search size={19}/>
      <input placeholder="Search by shop name or city…" value={q} onChange={event=>setQ(event.target.value)} onKeyDown={event=>event.key==='Enter'&&load()}/>
      <button onClick={load}>Search</button>
    </div>
    {error&&<p className="error-msg">{error}</p>}
    <div className="shop-grid">
      {shops.map(shop=><article className="shop-card" key={shop.id}>
        <div className="shop-visual">
          <div className="shop-visual-icon">✦</div>
          <span className="shop-tag">VERIFIED SHOP</span>
        </div>
        <div className="shop-info">
          <div className="shop-title">
            <h3>{shop.name}</h3>
            <span className="rating"><Star size={14} fill="currentColor"/> {Number(shop.rating||0).toFixed(1)}</span>
          </div>
          <p>{shop.description||'Professional laundry and garment care services.'}</p>
          <div className="shop-address"><MapPin size={15}/>{shop.address}, {shop.city}</div>
          <a className="text-btn" href={shopMapUrl(shop)} target="_blank" rel="noreferrer">View location in Google Maps ↗</a>
          <div className="shop-foot">
            <span>{shop.phone||'Contact through booking'}</span>
            {user?.role==='customer'
              ? <button className="text-btn" onClick={()=>location.href=`/book?shop=${shop.id}`}>Book now <ArrowUpRight size={16}/></button>
              : <span className="muted">Sign in as customer to book</span>}
          </div>
        </div>
      </article>)}
    </div>
    {!shops.length&&!error&&<div className="empty-state">No approved shops found yet. Please check back soon.</div>}
  </>;
}
