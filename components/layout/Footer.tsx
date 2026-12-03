import Link from "next/link";

export function Footer() {
  return <footer><div className="container foot-grid">
    <div><span className="brand-name" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", color: "var(--ivory)" }}>AK CARDS</span><p style={{ marginTop: 10 }}>Wedding invitations, stationery &amp; printing — designed, customised and shipped across India.</p></div>
    <div><h4>Shop</h4><ul><li><Link href="/products">All Collections</Link></li><li><Link href="/products?category=wedding-invites">Wedding Invitations</Link></li><li><Link href="/products?category=return-gifts">Return Gift Tags</Link></li></ul></div>
    <div><h4>Company</h4><ul><li><Link href="/about">About Us</Link></li><li><Link href="/contact">Contact</Link></li><li><Link href="/cart">Your Cart</Link></li></ul></div>
    <div><h4>Get in Touch</h4><p>Nagercoil, Tamil Nadu, India</p><p>hello@AK CARDS.in &nbsp;•&nbsp; +91 98765 43210</p></div>
  </div><div className="container foot-bottom"><span>© {new Date().getFullYear()} AK CARDS. All rights reserved.</span><span>Designed &amp; printed with care.</span></div></footer>;
}
