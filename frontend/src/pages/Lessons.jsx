import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { LESSONS } from "../lib/mockData";
import { useProgress } from "../context/ProgressContext";

export default function Lessons() {
  const { language } = useProgress();
  return (
    <div className="space-y-10" data-testid="lessons-page">
      <div>
        <div className="overline">Curriculum · {language}</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">Choose your study.</h1>
        <p className="text-muted-foreground mt-3 max-w-xl">Seven disciplines. Begin with whichever calls to you most today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LESSONS.categories.map((c, i) => (
          <motion.div key={c.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04 }}>
            <Link to={`/lessons/${c.id}`} data-testid={`lesson-card-${c.id}`}
              className="block border border-border p-8 hover:-translate-y-1 hover:shadow-lg hover:border-primary/40 transition-all duration-300 bg-card group">
              <div className="overline">{c.overline}</div>
              <div className="font-serif text-3xl mt-4">{c.title}</div>
              <div className="text-sm text-muted-foreground mt-3">{c.description}</div>
              <div className="mt-8 flex items-center gap-2 text-primary text-sm">
                Begin <ArrowRight size={14} className="group-hover:translate-x-1 transition" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
