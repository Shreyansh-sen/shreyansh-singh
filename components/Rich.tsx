import { Fragment } from "react";

/** Renders text where **double asterisks** mark highlighted words (metrics, key systems). */
export default function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
