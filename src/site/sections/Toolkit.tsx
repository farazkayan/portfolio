import { useState } from 'react';
import { skillCategories, type SkillItem } from '../../data/skillsData';
import { Marquee } from './Marquee';

const all = skillCategories.flatMap((c) => c.skills);
const half = Math.ceil(all.length / 2);

export function Toolkit() {
  const [tool, setTool] = useState<SkillItem>(all[0]);

  return (
    <section id="skills" className="tools" data-tone="ink" aria-labelledby="tools-heading">
      <div className="tools-head">
        <h2 id="tools-heading">Tools I use</h2>
        <p>
          I’m still learning many of these. Here are the tools I’ve picked up by building things and
          solving problems that mattered to me.
        </p>
      </div>
      <div className="tools-run" aria-hidden="true">
        <Marquee items={all.slice(0, half).map((s) => s.name)} seconds={60} />
        <Marquee items={all.slice(half).map((s) => s.name)} seconds={60} direction={-1} />
      </div>
      <div className="tools-body">
        <div className="tools-list">
          {skillCategories.map((cat) => (
            <div key={cat.num} className="tools-row">
              <h3>{cat.title}</h3>
              <ul>
                {cat.skills.map((s) => (
                  <li key={s.id}>
                    <button type="button" aria-pressed={s.id === tool.id} onClick={() => setTool(s)}>
                      {s.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="tool" aria-live="polite">
          <div className="tool-in" key={tool.id}>
            <h4>{tool.name}</h4>
            <dl>
              <dt>What I used it for</dt>
              <dd>{tool.whatUsedFor}</dd>
              <dt>Used in</dt>
              <dd>{tool.usedIn.join(', ')}</dd>
            </dl>
            {tool.note && <p>{tool.note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
