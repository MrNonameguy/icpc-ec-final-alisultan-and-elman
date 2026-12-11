import PageHeader from '../components/PageHeader.jsx';

// Страница-заглушка: содержимое будет добавлено в следующих версиях
export default function Achievements() {
  return (
    <>
      <PageHeader eyebrow="В разработке" title="Достижения" subtitle="Здесь появятся результаты команд на контестах и разборы задач." />
      <section className="container">
        <p className="notice">Раздел находится в разработке 🚧</p>
      </section>
    </>
  );
}
