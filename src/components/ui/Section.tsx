import { Container } from "./Container";
import { cn } from "./cn";

type SectionProps = {
  id?: string;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
};

/** Vertical rhythm wrapper: compact 24–40px mobile, 40–64px desktop. */
export function Section({ id, className, containerClassName, children }: SectionProps) {
  return (
    <section id={id} className={cn("relative py-6 sm:py-9 lg:py-11", className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
