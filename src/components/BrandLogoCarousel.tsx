import Image from "next/image";
import { BRAND_INFO } from "@/lib/brands";

const SLOT_SECONDS = 2.2;
const SEQUENCE = [BRAND_INFO.qualitin, BRAND_INFO.quattrus, BRAND_INFO.qplus];

export function BrandLogoCarousel() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      <div
        className="absolute inset-0 -z-10 rounded-full bg-foreground/5 blur-xl"
        aria-hidden="true"
      />
      {SEQUENCE.map((brand, index) => {
        // Delay negativo faz a animação já "nascer" no meio do ciclo em vez
        // de esperar (o que deixaria as 3 logos visíveis ao mesmo tempo no
        // início). Como o delay empurra o relógio pra frente, o índice que
        // deve tocar em 2º lugar precisa do maior delay recuado — por isso a
        // ordem é invertida aqui.
        const slotsFromEnd = (SEQUENCE.length - index) % SEQUENCE.length;
        const fadeDelay = -(slotsFromEnd * SLOT_SECONDS);

        return (
          <span
            key={brand.name}
            className="brand-logo-item absolute inset-0 flex items-center justify-center"
            style={{ animationDelay: `${fadeDelay}s, ${index * 0.4}s` }}
          >
            <Image
              src={brand.logo}
              alt={`Logo ${brand.name}`}
              fill
              sizes="64px"
              className="object-contain"
              priority={index === 0}
            />
          </span>
        );
      })}
    </div>
  );
}
