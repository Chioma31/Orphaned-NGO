import { Container } from "@/components/ui/primitives";
import { en, mainNav } from "@/content/en";
import { getSettings } from "@/lib/data";
import { DonateButton } from "./DonateButton";
import { HeaderShell } from "./HeaderShell";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export async function Header() {
  const settings = await getSettings();
  return (
    <HeaderShell>
      <Container className="flex h-20 items-center justify-between gap-6 lg:h-24">
        <Logo
          orgName={settings.orgName}
          line1={settings.wordmarkLine1}
          line2={settings.wordmarkLine2}
          logo={settings.logo}
        />
        <nav aria-label={en.header.mainNavLabel} className="hidden items-center gap-6 xl:flex 2xl:gap-8">
          <NavLinks items={mainNav} />
          <DonateButton />
        </nav>
        <MobileNav items={mainNav} donateSlot={<DonateButton fullWidth />} />
      </Container>
    </HeaderShell>
  );
}
