import React from "react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">© {new Date().getFullYear()} NeuraNodePay • Built for Cardano</div>
    </footer>
  );
}
