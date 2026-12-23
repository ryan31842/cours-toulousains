import Link from "next/link";
import { PRICE_LABEL } from "@/lib/constants";
import type { Teacher } from "@/lib/teachers";
import { ArrowRight, ArrowUpRight, MapPin } from "./Icons";
import TeacherImage from "./TeacherImage";

export default function TeacherCard({ teacher }: { teacher: Teacher }) {
  const fullName = `${teacher.firstName} ${teacher.lastName}`;

  return (
    <Link href={`/professeurs/${teacher.slug}`} className={`teacher-card accent-${teacher.accent}`}>
      <div className="teacher-photo">
        <TeacherImage
          teacher={teacher}
          alt={`Portrait de ${fullName}, professeur de ${teacher.subject.toLowerCase()} à Toulouse`}
          sizes="(max-width: 640px) 92vw, (max-width: 980px) 46vw, 360px"
        />
        <span className="teacher-subject-pill">{teacher.subject}</span>
        <span className="teacher-card-arrow" aria-hidden="true">
          <ArrowUpRight size={20} />
        </span>
      </div>

      <div className="teacher-card-body">
        <div className="teacher-card-head">
          <h3>{fullName}</h3>
          <span className="teacher-card-price">
            {PRICE_LABEL}
            <small>/h</small>
          </span>
        </div>
        <p className="teacher-card-levels">{teacher.levels.join(" · ")}</p>
        <p className="teacher-card-meta">
          <MapPin size={15} />
          {teacher.neighborhood}
        </p>
        <span className="teacher-card-link">
          Voir ses créneaux
          <ArrowRight size={17} />
        </span>
      </div>
    </Link>
  );
}
