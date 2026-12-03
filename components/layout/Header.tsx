"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { useCart } from "../cart/CartProvider";

const links = [{ href: "/", label: "Home" }, { href: "/products", label: "Collections" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { itemCount, ready } = useCart();
  const headerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeaderHeight = () => document.documentElement.style.setProperty("--site-header-height", `${header.getBoundingClientRect().height}px`);
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return <>
    <div className="topbar">Free design proof on every order &nbsp;•&nbsp; Pay 50% now, balance after approval &nbsp;•&nbsp; Ships pan-India</div>
    <header ref={headerRef} className="site-header"><nav className="nav">
      <Link href="/" className="brand"><span className="brand-name">AK CARDS</span><span className="brand-sub">Invitations &amp; Print Studio</span></Link>
      <ul className={`nav-links${open ? " open" : ""}`}>{links.map((link) => <li key={link.href}><Link href={link.href} className={pathname === link.href || (link.href === "/products" && pathname.startsWith("/products")) ? "active" : ""} onClick={() => setOpen(false)}>{link.label}</Link></li>)}</ul>
      <div className="nav-actions"><Link href="/cart" className={`icon-btn${pathname === "/cart" ? " active" : ""}`} title="Cart">🛒<span className="cart-count">{ready ? itemCount : 0}</span></Link><Link href="/products" className="btn btn-primary btn-sm desktop-order-btn">Order Now</Link>
      <button
        className="nav-toggle"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "✕" : "☰"}
      </button>
      </div>
    </nav></header>
  </>;
}
