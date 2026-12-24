import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { profile } from "../content/profile.js";
import { routes } from "../routes.js";

export default function Header() {
  const { pathname } = useLocation();
  // The menu remembers the page it was opened on, so any navigation closes it.
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const toggleRef = useRef(null);
  const close = () => setOpenOn(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      toggleRef.current.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
  };

  return (
    <header className="header" onBlur={closeWhenFocusLeaves}>
      <div className="wrap header__bar">
        <Link className="header__name" to="/" onClick={close}>
          {profile.shortName}
        </Link>
        <button
          ref={toggleRef}
          className="header__toggle"
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav className="header__nav" id="menu" aria-label="Main">
          {routes.map(({ path, label }) => (
            <NavLink key={path} to={path} end onClick={close}>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
