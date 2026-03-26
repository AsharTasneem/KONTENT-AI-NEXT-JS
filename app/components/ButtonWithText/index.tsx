import React from "react";
import Link from "next/link";

type Variant = "filled" | "transparent";
type IconPosition = "before" | "after" | "none";

interface ButtonProps {
  title: string;
  href?: string;
  target?: "_blank" | "_self";
  onClick?: () => void;
  icon?: React.ReactNode;
  variant?: Variant;
  iconPosition?: IconPosition;
  className?: string;
  disabled?:boolean;
}

export default function ButtonWithText({
  title,
  href,
  target = "_self",
  onClick,
  icon,
  variant,
  iconPosition = "none",
  className = "",
  disabled=false
}: ButtonProps) {
  const content = (
    <span
      className={`${"buttonWithText"} ${[variant]} ${[iconPosition]} ${className}`}
    >
      {icon && iconPosition === "before" && (
        <span className="icon">{icon}</span>
      )}
      <span className="btn-title">{title}</span>
      {icon && iconPosition === "after" && (
        <span className="icon">{icon}</span>
      )}
    </span>
  );

  // 👉 If href exists → render <a> (so target works correctly)
  if (href) {
    return (
      <Link
        href={href}
        target={target}
        onClick={onClick}
        className="linkWrapper"
      >
        {content}
      </Link>
    );
  }
  

  // 👉 Else → render <button>
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${"buttonWrapper"} ${className}`}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
