import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About — Tidy Nest",
  description:
    "Tidy Nest is a small, practical home-organization site for people who live in small flats, shared houses, and rented homes.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap">
      <div className="page">
        <h1>About Tidy Nest</h1>
        <p>
          Tidy Nest is a small, practical home-organization site. We write for people who live in{" "}
          <strong>small flats, shared houses, and rented homes</strong> — places where you cannot
          knock down a wall, drill into every stud, or spend $300 on matching bins.
        </p>
        <p>Every post on Tidy Nest follows the same promise:</p>
        <ul>
          <li>
            <strong>One room, one problem, one budget.</strong> No whole-house makeovers.
          </li>
          <li>
            <strong>Exact sizes.</strong> If we suggest a bin or a divider, we tell you the size to
            buy and the space it fits.
          </li>
          <li>
            <strong>Honest prices.</strong> Most ideas cost under $25, and we say the price before
            you start.
          </li>
          <li>
            <strong>A free printable checklist</strong> in every post, so the system stays tidy
            after day one.
          </li>
          <li>
            <strong>Renter-safe first.</strong> No-drill, removable, deposit-friendly options come
            before permanent ones.
          </li>
        </ul>

        <h2>Our signature system: The 15-Minute Renter Reset</h2>
        <p>
          Everything on Tidy Nest runs on one simple system —{" "}
          <strong>The 15-Minute Renter Reset</strong>. It has two parts: a nightly closing shift of
          fifteen minutes, and a Sunday reset of fifteen minutes. Both follow the same rules — work
          in order, stop when the timer rings, no drilling, no damage to the flat, and nothing that
          costs more than $25. The two reset posts on this site walk you through both halves, with a
          free printable checklist in each.
        </p>

        <h2>Why small spaces?</h2>
        <p>
          Most organization advice is written for big houses with spare rooms. Small homes need
          different rules: use the height of the room, give everything one home, and keep the daily
          reset under 10 minutes. That is the gap Tidy Nest fills — the big sites sell premium
          whole-home systems; we help you fix one drawer, one shelf, one closet at a time.
        </p>

        <h2>Who writes Tidy Nest</h2>
        <p>
          <strong>Mahfuz Ahmed</strong> — Home organization writer and renter-friendly storage
          researcher. Living in small apartments taught Mahfuz how to measure every shelf, test
          low-cost no-drill hardware, and turn 15-minute daily resets into habits that actually
          stick.
        </p>

        <h2>How we make money</h2>
        <p>
          Tidy Nest is free to read. The site is supported by display advertising, and some posts
          link to products we mention — if you buy through one of those links, we may earn a small
          commission at no extra cost to you. We only link to the type of product shown in the post,
          and we say so when a photo shows a similar item rather than the exact one.
        </p>
        <p>
          Questions or a small-space problem you want us to solve?{" "}
          <Link href="/contact">Send us a message</Link>.
        </p>
      </div>
    </div>
  );
}
