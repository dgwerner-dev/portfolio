import coverBiosthetics from "@/assets/projects/biosthetics/cover.jpg";
import coverZombie from "@/assets/projects/zombierural/cover.jpg";
import { ScrollAnimation } from "@/components/ScrollAnimation";
import ZombieRuralPreview from "@/components/ZombieRuralPreview";
import { useLang } from "@/i18n/LanguageContext";
import { projectsMeta } from "@/i18n/shared";
import { Clapperboard, ExternalLink, FolderGit2, Github, Lock } from "lucide-react";
import PropTypes from "prop-types";

const gradients = [
  "from-indigo-500/30 to-purple-500/10",
  "from-emerald-500/30 to-teal-500/10",
  "from-sky-500/30 to-blue-500/10",
  "from-rose-500/30 to-orange-500/10",
];

const projectCovers = {
  biosthetics: coverBiosthetics,
  zombierural: coverZombie,
};

const ProjectLinks = ({ project, t }) => (
  <div className="flex flex-wrap gap-4">
    {project.github && (
      <a
        href={project.github}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
      >
        <Github className="w-4 h-4" />
        <span>{t.projects.code}</span>
      </a>
    )}
    {project.live && (
      <a
        href={project.live}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
      >
        <ExternalLink className="w-4 h-4" />
        <span>{t.projects.live}</span>
      </a>
    )}
    {project.gameplay ? (
      <a
        href={project.gameplay}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
      >
        <Clapperboard className="w-4 h-4" />
        <span>{t.projects.gameplay}</span>
      </a>
    ) : project.featured ? (
      <span className="flex items-center space-x-1 text-gray-500">
        <Clapperboard className="w-4 h-4" />
        <span>{t.projects.gameplaySoon}</span>
      </span>
    ) : null}
    {!project.github && !project.live && !project.featured && (
      <span className="flex items-center space-x-1 text-gray-500">
        <Lock className="w-4 h-4" />
        <span>{t.projects.private}</span>
      </span>
    )}
  </div>
);

ProjectLinks.propTypes = {
  project: PropTypes.shape({
    github: PropTypes.string,
    live: PropTypes.string,
    gameplay: PropTypes.string,
    featured: PropTypes.bool,
  }).isRequired,
  t: PropTypes.shape({
    projects: PropTypes.shape({
      code: PropTypes.string,
      live: PropTypes.string,
      gameplay: PropTypes.string,
      gameplaySoon: PropTypes.string,
      private: PropTypes.string,
    }),
  }).isRequired,
};

const Projects = () => {
  const { t } = useLang();
  const projects = Object.keys(projectsMeta).map((id, index) => ({
    id,
    ...projectsMeta[id],
    ...t.projects.items[id],
    gradient: gradients[index % gradients.length],
  }));

  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <div className="min-h-screen pt-20 px-4 max-w-6xl mx-auto pb-20">
      <ScrollAnimation>
        <h2 className="text-4xl font-bold mb-12 gradient-text">
          {t.projects.title}
        </h2>
      </ScrollAnimation>

      <div className="space-y-8 mb-8">
        {featured.map((project) => (
          <ScrollAnimation key={project.id}>
            <article className="bg-gray-800/50 rounded-xl overflow-hidden backdrop-blur-sm border border-white/5">
              <div className="grid md:grid-cols-[280px,1fr]">
                <div className="relative min-h-48 md:min-h-full">
                  <img
                    src={coverZombie}
                    alt={project.title}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
                </div>
                <div className="p-6 sm:p-8 flex flex-col">
                  <h3 className="text-2xl font-semibold mb-3">{project.title}</h3>
                  <p className="text-gray-400 mb-4 flex-grow leading-relaxed">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-sm bg-amber-500/15 text-amber-100/90 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <ProjectLinks project={project} t={t} />
                </div>
              </div>
              {project.interactive && (
                <div className="border-t border-white/5">
                  <ZombieRuralPreview
                    badge={t.projects.previewBadge}
                    hint={t.projects.previewHint}
                  />
                </div>
              )}
            </article>
          </ScrollAnimation>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {rest.map((project) => {
          const cover = projectCovers[project.cover] || projectCovers[project.id];
          return (
            <ScrollAnimation key={project.id}>
              <div className="bg-gray-800/50 rounded-lg overflow-hidden backdrop-blur-sm h-full flex flex-col">
                {cover ? (
                  <img
                    src={cover}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-32 object-cover bg-[#faf8f5]"
                  />
                ) : (
                  <div
                    className={`h-32 bg-gradient-to-br ${project.gradient} flex items-center justify-center`}
                    aria-hidden="true"
                  >
                    <FolderGit2 className="w-12 h-12 text-white/70" />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                  <p className="text-gray-400 mb-4 flex-grow">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-sm bg-purple-500/20 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <ProjectLinks project={project} t={t} />
                </div>
              </div>
            </ScrollAnimation>
          );
        })}
      </div>
    </div>
  );
};

export default Projects;
