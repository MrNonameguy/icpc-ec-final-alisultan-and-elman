import PageHeader from '../components/PageHeader.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import TeamCard from '../components/TeamCard.jsx';
import { teams } from '../data/teams.js';
import { teamRoles } from '../data/icpc.js';
import './Teams.css';

export default function Teams() {
  return (
    <>
      <PageHeader
        eyebrow="Состав клуба"
        title="Команды"
        subtitle="Как и на ICPC, каждая команда — это три участника и тренер. Составы обновляются после внутренних отборов перед сезоном Kyrgyzstan Regional."
      />

      <section className="container">
        <div className="teams-grid">
          {teams.map((team, index) => (
            <TeamCard key={team.id} team={team} index={index} />
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeading
          index="01"
          title="Роли внутри команды"
          lead="На контесте у команды один компьютер, поэтому роли распределяют заранее."
        />
        <ul className="roles">
          {teamRoles.map((role) => (
            <li key={role.key} className="roles__item">
              <span className="roles__key mono">{role.key}</span>
              <h3 className="roles__title">{role.title}</h3>
              <p className="roles__text">{role.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
