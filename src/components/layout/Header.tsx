import { en, mainNav } from "@/content/en";
import { Container } from "@/components/ui/primitives";
import { DonateButton } from "./DonateButton";
import { HeaderShell } from "./HeaderShell";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <HeaderShell>
      <Container className="flex h-20 items-center justify-between gap-6 lg:h-24">
        <Logo />
        <nav aria-label={en.header.mainNavLabel} className="hidden items-center gap-6 xl:flex 2xl:gap-8">
          <NavLinks items={mainNav} />
          <DonateButton />
        </nav>
        <MobileNav items={mainNav} donateSlot={<DonateButton fullWidth />} />
      </Container>
    </HeaderShell>
  );
}
