
import { useEffect, useState, useCallback } from 'react';
import {
  Package,
  Clock,
  CheckCircle2,
  IndianRupee,
  ArrowUpRight,
  Store,
  Users,
  Truck,
  ShieldCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n || 0);

function shopDestination(booking) {
  if (booking.shop_latitude != null && booking.shop_longitude != null) {
    return String(booking.shop_latitude) + ',' + String(booking.shop_longitude);
  }
  return [booking.shop_address, booking.shop_city].filter(Boolean).join(', ');
}

function mapsDirections(destination, origin) {
  const params = new URLSearchParams({ api: '1', destination, travelmode: 'driving' });
  if (origin) params.set('origin', origin);
  return 'https://www.google.com/maps/dir/?' + params.toString();
}
const roleConfig = {
  customer: {
    title: 'Customer Dashboard',
    subtitle: 'Manage your laundry bookings and track your orders.',
    first: 'Total bookings',
    second: 'In progress',
    third: 'Completed',
    fourth: 'Total spend'
  },
  owner: {
    title: 'Laundry Shop Owner Dashboard',
    subtitle: 'Manage your shop and monitor incoming customer orders.',
    first: 'Total orders',
    second: 'In progress',
    third: 'Completed',
    fourth: 'Order value'
  },
  staff: {
    title: 'Staff Dashboard',
    subtitle: 'View your laundry work and monitor order progress.',
    first: 'Assigned orders',
    second: 'In progress',
    third: 'Completed',
    fourth: 'Orders today'
  },
  delivery: {
    title: 'Delivery Partner Dashboard',
    subtitle: 'Manage your pickup and delivery assignments.',
    first: 'Assigned orders',
    second: 'In progress',
    third: 'Delivered',
    fourth: 'Delivery value'
  }
};

export default function Dashboard() {
  const { user, token } = useAuth();

  const [data, setData] = useState({
    bookings: [],
    stats: null,
    shop: null,
    users: [],
    pending: []
  });

  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  const role = String(user?.role || '').toLowerCase();
  const config = roleConfig[role];

  const load = useCallback(async () => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setErr('');

      if (role === 'admin') {
        const [overview, pending, users] = await Promise.all([
          api('/admin/overview', { token }),
          api('/admin/shops/pending', { token }),
          api('/admin/users', { token })
        ]);

        setData({
          bookings: [],
          stats: overview.stats,
          pending: pending.shops || [],
          users: users.users || [],
          shop: null
        });
      } else {
        const result = await api('/bookings', { token });

        let shop = null;

        if (role === 'owner') {
          const shopResult = await api('/owner/shop', { token });
          shop = shopResult.shop;
        }

        setData({
          bookings: result.bookings || [],
          stats: null,
          shop,
          pending: [],
          users: []
        });
      }
    } catch (error) {
      setErr(error.message || 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [user, token, role]);

  useEffect(() => {
    load();
  }, [load]);

  async function approve(id) {
    try {
      await api(`/admin/shops/${id}/approve`, {
        method: 'PATCH',
        token
      });
      load();
    } catch (error) {
      setErr(error.message);
    }
  }

  async function updateStatus(id, status) {
    try {
      await api(`/bookings/${id}/status`, {
        method: 'PATCH',
        token,
        body: { status }
      });
      load();
    } catch (error) {
      setErr(error.message);
    }
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (err) {
    return (
      <div className="error-msg">
        {err}
        <button className="small-btn" onClick={load}>Retry</button>
      </div>
    );
  }

  if (!user) return null;

  const bookings = data.bookings;
  const completed = bookings.filter(b =>
    ['delivered', 'completed'].includes(b.status)
  );

  const active = bookings.filter(b =>
    !['delivered', 'completed', 'cancelled'].includes(b.status)
  );

  const totalValue = bookings.reduce(
    (sum, b) => sum + Number(b.total_amount || 0),
    0
  );

  const firstName = user.name?.split(' ')[0] || 'User';

  // ADMINISTRATOR DASHBOARD
  if (role === 'admin') {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">ADMINISTRATION</span>
            <h1>Welcome, {firstName}.</h1>
            <p>Monitor and manage the complete FreshFold platform.</p>
          </div>
          <ShieldCheck size={38} />
        </div>

        <div className="stats-grid">
          {[
            ['Total users', data.stats?.users, Users],
            ['Laundry shops', data.stats?.shops, Store],
            ['Total bookings', data.stats?.bookings, Package],
            ['Booking revenue', money(data.stats?.revenue), IndianRupee]
          ].map(([label, value, Icon]) => (
            <div className="stat-card" key={label}>
              <div className="stat-icon"><Icon size={19} /></div>
              <span>{label}</span>
              <strong>{value ?? '—'}</strong>
            </div>
          ))}
        </div>

        <section className="section-card">
          <div className="section-head">
            <div>
              <h2>Shops awaiting approval</h2>
              <p>Review new laundry shop applications.</p>
            </div>
            <span className="count-pill">
              {data.pending.length} pending
            </span>
          </div>

          {data.pending.length ? data.pending.map(shop => (
            <div className="list-row" key={shop.id}>
              <div>
                <b>{shop.name}</b>
                <small>
                  {shop.owner_name} · {shop.city} · {shop.owner_email}
                </small>
              </div>
              <button
                className="small-btn"
                onClick={() => approve(shop.id)}
              >
                Approve shop
              </button>
            </div>
          )) : (
            <div className="empty-state">
              No pending shop applications.
            </div>
          )}
        </section>

        <section className="section-card">
          <h2>Platform users</h2>
          <p>{data.users.length} registered users</p>
        </section>
      </>
    );
  }

  // UNKNOWN ROLE
  if (!config) {
    return (
      <section className="section-card">
        <h2>Account role not recognised</h2>
        <p>Your account role is: {user.role || 'Not assigned'}.</p>
        <p>Please contact the administrator.</p>
      </section>
    );
  }

  // ROLE-SPECIFIC DASHBOARD
  const stats = [
    [config.first, bookings.length, Package],
    [config.second, active.length, Clock],
    [config.third, completed.length, CheckCircle2],
    [
      config.fourth,
      role === 'customer' || role === 'owner'
        ? money(totalValue)
        : bookings.length,
      role === 'delivery' ? Truck : IndianRupee
    ]
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            {role.toUpperCase()} WORKSPACE
          </span>
          <h1>Welcome, {firstName}.</h1>
          <p>{config.subtitle}</p>
        </div>

        {role === 'customer' && (
          <Link to="/shops" className="primary-btn">
            Book laundry <ArrowUpRight size={17} />
          </Link>
        )}

        {role === 'owner' && (
          <Link to="/shop-setup" className="primary-btn">
            Manage shop <ArrowUpRight size={17} />
          </Link>
        )}

        {role === 'delivery' && <Truck size={38} />}
        {role === 'staff' && <Users size={38} />}
      </div>

      <div className="stats-grid">
        {stats.map(([label, value, Icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon"><Icon size={19} /></div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {role === 'owner' && (
        <section className="section-card owner-box">
          <div>
            <h2>Your laundry shop</h2>
            <p>
              {data.shop
                ? `${data.shop.name} · ${
                    data.shop.is_approved
                      ? 'Approved'
                      : 'Awaiting admin approval'
                  }`
                : 'Create your shop profile to start receiving bookings.'}
            </p>
          </div>

          {!data.shop && (
            <Link className="primary-btn" to="/shop-setup">
              Set up shop
            </Link>
          )}
        </section>
      )}

      {role === 'staff' && (
        <section className="section-card">
          <h2>My assigned laundry work</h2>
          <p>Orders returned by your account's booking API.</p>
        </section>
      )}

      {role === 'delivery' && (
        <section className="section-card">
          <h2>My pickup and delivery work</h2>
          <p>All active bookings are shown here with Google Maps pickup and return routes.</p>
        </section>
      )}

      <section className="section-card">
        <div className="section-head">
          <div>
            <h2>
              {role === 'customer' && 'Your recent bookings'}
              {role === 'owner' && 'Incoming shop bookings'}
              {role === 'staff' && 'Assigned orders'}
              {role === 'delivery' && 'Delivery assignments'}
            </h2>
            <p>View your current laundry order information.</p>
          </div>
          <span className="count-pill">
            {bookings.length} total
          </span>
        </div>

        {bookings.length ? bookings.map(booking => (
          <div className="booking-row" key={booking.id} style={role === 'delivery' ? { flexWrap: 'wrap' } : undefined}>
            <div className="token-box">{booking.token}</div>

            <div className="booking-main">
              <b>{booking.shop_name || 'Laundry booking'}</b>
              <small>
                {booking.quantity_kg || 0} kg ·{' '}
                {booking.pickup_date
                  ? new Date(booking.pickup_date).toLocaleDateString('en-IN')
                  : 'Date not set'}{' '}
                · {money(booking.total_amount)}
              </small>
            </div>

            <span className={`status status-${booking.status}`}>
              {booking.status?.replaceAll('_', ' ')}
            </span>


            {role === 'delivery' && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginLeft: 'auto' }}>
                <a className="text-btn" href={mapsDirections(booking.pickup_address)} target="_blank" rel="noreferrer">
                  Directions to pickup <ArrowUpRight size={15} />
                </a>
                {booking.shop_address && <>
                  <a className="text-btn" href={mapsDirections(shopDestination(booking), booking.pickup_address)} target="_blank" rel="noreferrer">
                    Pickup to shop <ArrowUpRight size={15} />
                  </a>
                  <a className="text-btn" href={mapsDirections(booking.pickup_address, shopDestination(booking))} target="_blank" rel="noreferrer">
                    Shop to customer <ArrowUpRight size={15} />
                  </a>
                </>}
              </div>
            )}

            {role === 'owner' && (
              <select
                className="status-select"
                value={booking.status}
                onChange={e => updateStatus(booking.id, e.target.value)}
              >
                <option value="placed">Placed</option>
                <option value="confirmed">Confirmed</option>
                <option value="picked_up">Picked up</option>
                <option value="washing">Washing</option>
                <option value="ready">Ready</option>
                <option value="out_for_delivery">Out for delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            )}
          </div>
        )) : (
          <div className="empty-state">
            <Package size={28} />
            <b>No orders available</b>
            <span>Orders assigned to your account will appear here.</span>

            {role === 'customer' && (
              <Link to="/shops" className="text-btn">
                Explore laundry shops <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        )}
      </section>
    </>
  );
}
