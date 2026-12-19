import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.scss";

type Variant = "primary" | "ghost" | "link";

type Common = {
  variant?: Variant;
  size?: "md" | "sm";
  icon?: ReactNode;
  iconBadge?: boolean;
  className?: string;
  children: ReactNode;
};

type AsButton = Common &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export default function Button(props: AsButton | AsLink) {
  const {
    variant = "primary",
    size = "md",
    icon,
    iconBadge = false,
    className,
    children,
    ...rest
  } = props;

  const cls = [
    styles.btn,
    styles[variant],
    size === "sm" ? styles.sm : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span>{children}</span>
      {icon &&
        (iconBadge ? <span className={styles.iconWrap}>{icon}</span> : icon)}
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  );
}
