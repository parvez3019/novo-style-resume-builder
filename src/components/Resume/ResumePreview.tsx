import { useEffect, useRef, useState } from 'react';
import { describeOverflow, getFitSuggestions, getPageOverflow } from '../../lib/pageOverflow';
import { loadThemeFont, themeToCssVariables } from '../../lib/theme';
import type { ResumeData } from '../../types/resume';
import { AchievementsSection } from './sections/AchievementsSection';
import { CommunitySection } from './sections/CommunitySection';
import { EducationSection } from './sections/EducationSection';
import { ResumeHeader } from './sections/ResumeHeader';
import { SkillsSection } from './sections/SkillsSection';
import { WorkExperienceSection } from './sections/WorkExperienceSection';
import '../../styles/resume-template.css';

interface Props {
  resume: ResumeData;
}

export function ResumePreview({ resume }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const [pageHeight, setPageHeight] = useState(0);

  useEffect(() => {
    loadThemeFont(resume.theme.fontFamily);
  }, [resume.theme.fontFamily]);

  // Re-measure whenever the content grows or shrinks: edits, theme presets,
  // and web fonts finishing loading all change the page height.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const observer = new ResizeObserver(() => {
      setPageHeight(page.getBoundingClientRect().height);
    });
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  const { pages, overflows } = getPageOverflow(pageHeight);

  return (
    <div className="resume-preview-wrap">
      {overflows && (
        <p className="page-overflow-hint no-print" role="status" data-export-ignore>
          {describeOverflow(pages, getFitSuggestions(resume.theme))}
        </p>
      )}
      <div className="resume-preview-frame">
        <article
          ref={pageRef}
          className="resume-page"
          id="resume-preview"
          style={themeToCssVariables(resume.theme)}
        >
          <ResumeHeader personal={resume.personal} />
          <div className="resume-body">
            <div className="resume-main">
              <WorkExperienceSection jobs={resume.workExperience} />
            </div>
            <aside className="resume-sidebar">
              <SkillsSection skills={resume.skills} />
              <CommunitySection community={resume.community} />
              <EducationSection education={resume.education} />
              <AchievementsSection achievements={resume.achievements} />
            </aside>
          </div>
          {Array.from({ length: pages - 1 }, (_, index) => (
            <div
              key={index}
              className="page-break-marker no-print"
              data-export-ignore
              style={{ top: `calc(297mm * ${index + 1})` }}
            >
              <span>Page {index + 2} starts here</span>
            </div>
          ))}
        </article>
      </div>
    </div>
  );
}
