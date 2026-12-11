import PageHeader from '../components/PageHeader.jsx';

// Страница-заглушка: содержимое будет добавлено в следующих версиях
export default function Training() {
  return (
    <>
      <PageHeader eyebrow="В разработке" title="Тренировки" subtitle="Здесь появится расписание занятий клуба по уровням и дням недели." />
      <section className="container">
        <p className="notice">Раздел находится в разработке 🚧</p>
      </section>
    </>
  );
}
