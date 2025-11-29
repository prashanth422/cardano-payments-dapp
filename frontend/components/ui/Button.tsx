import React from "react";
import styles from "./Button.module.css";

export default function Button({ children, onClick, className }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button className={`${styles.btn} ${className || ""}`} onClick={onClick}>
      {children}
    </button>
  );
}
