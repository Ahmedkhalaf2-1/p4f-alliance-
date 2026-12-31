import { Container } from "./Container";
import { cn } from "./cn";

type SectionProps = {
  id?: string;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
};

/** Vertical rhythm wrapper: 24px between sections on phones, 40px on tablets, 88px on desktop. */
export function Section({ id, className, containerClassName, children }: SectionProps) {
  return (
    <section id={id} className={cn("relative py-3 sm:py-5 lg:py-11", className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
