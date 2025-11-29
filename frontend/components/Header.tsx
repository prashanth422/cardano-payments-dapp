import React from "react";

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="logo">NeuraNodePay</div>
        <nav className="nav"> 
          <a href="#features">Features</a>
          <a href="#docs">Docs</a>
        </nav>
      </div>
    </header>
  );
}
