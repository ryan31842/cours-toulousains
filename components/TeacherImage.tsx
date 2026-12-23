import Image from "next/image";

type TeacherImageProps = {
  teacher: { photo: string; firstName: string; lastName: string };
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Affiche la photo d'un professeur (photo d'exemple optimisée, photo envoyée par un prof,
 * ou initiales si aucune photo n'a été fournie).
 */
export default function TeacherImage({ teacher, alt, sizes, priority = false, className }: TeacherImageProps) {
  const decorative = alt === "";
  const extraClass = className ? ` ${className}` : "";

  if (teacher.photo.startsWith("/api/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={teacher.photo}
        alt={alt}
        className={`photo-fill${extraClass}`}
        aria-hidden={decorative || undefined}
      />
    );
  }

  if (teacher.photo) {
    return <Image src={teacher.photo} alt={alt} fill sizes={sizes} priority={priority} className={className} />;
  }

  const initials = `${teacher.firstName.charAt(0)}${teacher.lastName.charAt(0)}`.toUpperCase();
  return (
    <span className={`avatar-fallback${extraClass}`} aria-hidden={decorative || undefined}>
      {initials}
    </span>
  );
}
