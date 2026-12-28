/* Make Your Mind Up component props. Load tokens.css, bundle.css, React 18 and bundle.js: window.MakeyourmindupDesignSystem_c95a6b. */
import * as React from "react";

export type SheetColour = "butter" | "coral" | "lilac" | "mint" | "cream" | "page";
export interface NavLink { label: string; href: string }

export interface SheetProps extends React.HTMLAttributes<HTMLElement> {
  /** "page" follows data-theme: ink with cream words, or cream with ink words. */
  colour?: SheetColour;
  as?: keyof JSX.IntrinsicElements;
  /** Leaves out the space above and below the words. */
  bare?: boolean;
}
export function Sheet(props: SheetProps): JSX.Element;

export interface BillProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** The headline in ordinary letters. */
  text: string;
  place?: "opening" | "story" | "story-wide" | "section" | "question" | "closing";
  as?: "h1" | "h2" | "h3";
}
export function Bill(props: BillProps): JSX.Element;
/** The lines a headline breaks into, for a picture drawn by hand. */
export function linesOf(text: string, place?: BillProps["place"]): string[];

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  /** Makes it a link that looks like the button. */
  href?: string;
  busy?: boolean;
}
export function Button(props: ButtonProps): JSX.Element;

export function Link(props: React.AnchorHTMLAttributes<HTMLAnchorElement>): JSX.Element;

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** The words of the button joined to the box. It sends the form it is in. */
  action?: string;
  hint?: string;
  error?: string;
}
export function Field(props: FieldProps): JSX.Element;

export interface MarkProps extends React.SVGProps<SVGSVGElement> {
  width?: number;
  /** What a screen reader says. Pass an empty string when the name is already said beside it. */
  title?: string;
}
export function Mark(props: MarkProps): JSX.Element;

export interface HeaderProps { when?: React.ReactNode; links?: NavLink[]; home?: string; colour?: SheetColour; /** Width of the mark. */ width?: number }
export function Header(props: HeaderProps): JSX.Element;

export interface FooterProps { line: string; action?: string; actionHref?: string; links?: NavLink[]; children?: React.ReactNode }
export function Footer(props: FooterProps): JSX.Element;

export interface RuledRowProps { rows: { label: string; title: string; href?: string; note?: string }[]; className?: string }
export function RuledRow(props: RuledRowProps): JSX.Element;

export interface EvidenceProps {
  /** A real picture of the page, with what it says in alt. */
  src?: string;
  alt?: string;
  /** Or the exact words, with the part that matters. */
  quote?: string;
  mark?: string;
  /** Who and when. */
  source: string;
  href?: string;
  className?: string;
}
export function Evidence(props: EvidenceProps): JSX.Element;

export interface UnitBarsProps { rows: { label: string; count: number }[]; /** What one block is. */ unit: string; source?: string; className?: string }
export function UnitBars(props: UnitBarsProps): JSX.Element;

export interface SignUpProps { href: string; line?: string; label?: string; note?: string; privacy?: string }
export function SignUp(props: SignUpProps): JSX.Element;
