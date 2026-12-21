type Props = { name: string; className?: string; title?: string };

/** One symbol from the sprite. Decorative by default. */
export default function Ornament({ name, className, title }: Props) {
  return (
    <svg className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <use href={`#${name}`} />
    </svg>
  );
}
