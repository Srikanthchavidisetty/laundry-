import {useEffect,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../services/api';
import {useAuth} from '../context/AuthContext';

const emptyForm={name:'',description:'',address:'',city:'',phone:'',latitude:'',longitude:''};

export default function ShopSetup(){
  const {token}=useAuth();
  const navigate=useNavigate();
  const [form,setForm]=useState(emptyForm);
  const [editing,setEditing]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [locating,setLocating]=useState(false);
  const [locationMessage,setLocationMessage]=useState('');
  const [error,setError]=useState('');

  useEffect(()=>{
    let active=true;
    api('/owner/shop',{token})
      .then(({shop})=>{
        if(!active||!shop)return;
        setEditing(true);
        setForm({
          name:shop.name||'',
          description:shop.description||'',
          address:shop.address||'',
          city:shop.city||'',
          phone:shop.phone||'',
          latitude:shop.latitude==null?'':String(shop.latitude),
          longitude:shop.longitude==null?'':String(shop.longitude)
        });
      })
      .catch(problem=>{if(active)setError(problem.message);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[token]);

  function setField(name,value){
    setForm(current=>({...current,[name]:value}));
  }

  function useCurrentLocation(){
    setLocationMessage('');
    if(!navigator.geolocation){
      setLocationMessage('This browser does not provide device location. You can still use the address in Google Maps.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({coords})=>{
        setForm(current=>({...current,latitude:coords.latitude.toFixed(7),longitude:coords.longitude.toFixed(7)}));
        setLocationMessage('Device location added to your shop.');
        setLocating(false);
      },
      ()=>{
        setLocationMessage('Location was not available. Allow location access or use the address in Google Maps.');
        setLocating(false);
      },
      {enableHighAccuracy:true,timeout:15000,maximumAge:60000}
    );
  }

  const mapQuery=form.latitude&&form.longitude
    ? `${form.latitude},${form.longitude}`
    : `${form.address} ${form.city}`.trim();
  const mapUrl=mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
    : '';

  async function submit(event){
    event.preventDefault();
    setSaving(true);
    setError('');
    try{
      await api('/owner/shop',{method:editing?'PATCH':'POST',token,body:form});
      navigate('/dashboard');
    }catch(problem){
      setError(problem.message);
    }finally{
      setSaving(false);
    }
  }

  if(loading)return <div className="loading">Loading shop profile…</div>;

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">OWNER ONBOARDING</span>
        <h1>{editing?'Manage your laundry shop':'Set up your laundry shop'}</h1>
        <p>{editing?'Update business details and the location customers and drivers use.':'Submit your business details for administrator approval.'}</p>
      </div>
    </div>
    <form className="section-card booking-form" onSubmit={submit}>
      <div className="form-grid">
        <div>
          <label>Shop name *</label>
          <input required value={form.name} onChange={event=>setField('name',event.target.value)}/>
        </div>
        <div>
          <label>Contact phone</label>
          <input value={form.phone} onChange={event=>setField('phone',event.target.value)}/>
        </div>
        <div>
          <label>City *</label>
          <input required value={form.city} onChange={event=>setField('city',event.target.value)}/>
        </div>
        <div className="span-two">
          <label>Full address *</label>
          <textarea required value={form.address} onChange={event=>setField('address',event.target.value)}/>
        </div>
        <div className="span-two">
          <label>Shop location</label>
          <p className="muted">Add your device location for more accurate shop and delivery directions.</p>
          <div style={{display:'flex',gap:'10px',alignItems:'center',flexWrap:'wrap',marginTop:'10px'}}>
            <button className="small-btn" type="button" onClick={useCurrentLocation} disabled={locating}>
              {locating?'Finding location…':'Use my current location'}
            </button>
            {mapUrl&&<a className="text-btn" href={mapUrl} target="_blank" rel="noreferrer">Check in Google Maps ↗</a>}
          </div>
          {(form.latitude&&form.longitude)&&<p className="muted">Saved coordinates: {form.latitude}, {form.longitude}</p>}
          {locationMessage&&<p className="muted" role="status">{locationMessage}</p>}
        </div>
        <div className="span-two">
          <label>Description</label>
          <textarea rows="3" value={form.description} onChange={event=>setField('description',event.target.value)}/>
        </div>
      </div>
      {error&&<p className="error-msg">{error}</p>}
      <button className="primary-btn" disabled={saving}>
        {saving?'Saving…':editing?'Save shop details':'Submit shop for approval'}
      </button>
    </form>
  </>;
}
