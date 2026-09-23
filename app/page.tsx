import { Cursor, Header, Hud, Preloader, RecDot } from "@/components/chrome";
import { MotionBoot } from "@/components/MotionBoot";
import { Contact, Craft, Hero, Manifesto, Perspectives, Reel, Services } from "@/components/sections";

export default function Home() {
  return (
    <>
      <a href="#manifesto" className="skip">
        Skip to content
      </a>
      <Preloader />
      <Header />
      <main>
        <Hero />
        <Manifesto />
        <Perspectives />
        <Services />
        <Reel />
        <Craft />
        <Contact />
      </main>
      <Hud />
      <RecDot />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <MotionBoot />
    </>
  );
}
