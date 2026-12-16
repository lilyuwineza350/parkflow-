
import {
  LayoutDashboard,
  ParkingSquare,
  CarFront,
  ClipboardList,
  LogOut,
  History,
  Settings,
  Menu,
  X
} from 'lucide-react';

const links = [
  ['Dashboard', 'dashboard', LayoutDashboard],
  ['Parking Slots', 'slots', ParkingSquare],
  ['Vehicle Entry', 'entry', CarFront],
  ['Active Sessions', 'sessions', ClipboardList],
  ['Vehicle Exit', 'exit', LogOut],
  ['Parking Activity', 'activity', History],
  ['Reports', 'reports', ClipboardList],
  ['Settings', 'settings', Settings]
];

export default function Sidebar({
  page,
  setPage,
  open,
  setOpen,
  onLogout
}) {
  return (
    <>
      <button
        className="mobile-menu"
        aria-label="Open navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">
            <ParkingSquare size={21} />
          </span>
          <span>
            Park<span>Flow</span>
          </span>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav aria-label="Main navigation">
          {links.map(([label, id, Icon]) => (
            <button
              key={id}
              className={`nav-link ${page === id ? 'active' : ''}`}
              onClick={() => {
                setPage(id);
                setOpen(false);
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="side-user">
            <div className="avatar">OP</div>
            <div>
              <strong>Operator</strong>
              <small>System role</small>
            </div>
          </div>

          <button className="reset-button" onClick={onLogout}>
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
