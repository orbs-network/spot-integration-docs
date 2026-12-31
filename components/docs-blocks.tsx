"use client";

import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from "react";

import styles from "@/components/docs-blocks.module.css";
import type { ImageSize } from "@/lib/image-size";
import { CALLOUT_LABELS, type CalloutType } from "@/lib/markdown-plugins";

export function Callout({
  children,
  title,
  type,
}: {
  children?: ReactNode;
  title?: string;
  type: CalloutType;
}) {
  return (
    <div className={styles.callout} data-type={type} role="note">
      <p className={styles.calloutTitle}>{title ?? CALLOUT_LABELS[type]}</p>
      {children}
    </div>
  );
}

/** The first button is the main one. */
export function Buttons({ children }: { children?: ReactNode }) {
  return <div className={styles.buttons}>{children}</div>;
}

export function Cards({ children }: { children?: ReactNode }) {
  return <div className={styles.cards}>{children}</div>;
}

export function Steps({ children }: { children?: ReactNode }) {
  return <ol className={styles.steps}>{children}</ol>;
}

export function Step({ children }: { children?: ReactNode }) {
  return <li className={styles.step}>{children}</li>;
}

const TabsContext = createContext<{ activeIndex: number; id: string } | null>(null);

export function Tabs({ children, titles }: { children?: ReactNode; titles: string }) {
  const id = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labels = JSON.parse(titles) as string[];

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = labels.length - 1;
    const next = {
      ArrowLeft: activeIndex === 0 ? last : activeIndex - 1,
      ArrowRight: activeIndex === last ? 0 : activeIndex + 1,
      End: last,
      Home: 0,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist">
        {labels.map((label, index) => (
          <button
            aria-controls={`${id}-panel-${index}`}
            aria-selected={index === activeIndex}
            id={`${id}-tab-${index}`}
            key={label}
            onClick={() => setActiveIndex(index)}
            onKeyDown={moveFocus}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            role="tab"
            tabIndex={index === activeIndex ? 0 : -1}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      <TabsContext.Provider value={{ activeIndex, id }}>{children}</TabsContext.Provider>
    </div>
  );
}

/** Every panel stays in the page, so search engines and the docs search see all of them. */
export function Tab({ children, index }: { children?: ReactNode; index: number | string }) {
  const tabs = useContext(TabsContext);
  if (!tabs) throw new Error("Tab must be rendered inside Tabs");
  const tabIndex = Number(index);

  return (
    <div
      aria-labelledby={`${tabs.id}-tab-${tabIndex}`}
      className={styles.tabPanel}
      hidden={tabs.activeIndex !== tabIndex}
      id={`${tabs.id}-panel-${tabIndex}`}
      role="tabpanel"
    >
      {children}
    </div>
  );
}

const WIDE_IMAGE_WIDTH = 600;

export function DocsImage({ alt, height, phone, src, title, width }: {
  alt: string;
  height: number;
  phone?: ImageSize & { src: string };
  src: string;
  title?: string;
  width: number;
}) {
  const isWide = !phone && width > WIDE_IMAGE_WIDTH;

  return (
    <>
      {/* A wide image scrolls on phones, so the keyboard has to reach it. */}
      <span className={`${styles.scroller} scroll-fade`} tabIndex={isWide ? 0 : undefined}>
        <picture>
          {phone ? (
            <source height={phone.height} media="(max-width: 640px)" srcSet={phone.src} width={phone.width} />
          ) : null}
          {/* Mostly SVG diagrams, which next/image does not optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={alt}
            className={isWide ? `${styles.image} ${styles.wide}` : styles.image}
            decoding="async"
            height={height}
            loading="lazy"
            src={src}
            width={width}
          />
        </picture>
      </span>
      {title ? <figcaption className={styles.caption}>{title}</figcaption> : null}
    </>
  );
}
